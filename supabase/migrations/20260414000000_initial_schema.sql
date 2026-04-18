-- Enable extensions
create extension if not exists "pg_trgm";

-- ─────────────────────────────────────────────────────────────
-- ENUMS
-- ─────────────────────────────────────────────────────────────
create type member_role as enum ('chairman', 'board_member');
create type payment_status as enum ('paid', 'debtor');
create type preferred_contact as enum ('phone', 'email', 'sms');
create type interaction_type as enum ('sms', 'email', 'call', 'note', 'complaint');
create type interaction_direction as enum ('inbound', 'outbound');
create type linked_item_type as enum ('storage_room', 'parking_spot', 'electronic_key', 'gate_remote');

-- ─────────────────────────────────────────────────────────────
-- ORGANIZATIONS (KÜs)
-- ─────────────────────────────────────────────────────────────
create table organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  address     text not null default '',
  city        text not null default '',
  reg_code    text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- MEMBERS (chairman/board → org mapping)
-- ─────────────────────────────────────────────────────────────
create table members (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  org_id      uuid not null references organizations(id) on delete cascade,
  role        member_role not null default 'chairman',
  created_at  timestamptz not null default now(),
  unique (user_id, org_id)
);

create index members_user_id_idx on members(user_id);
create index members_org_id_idx  on members(org_id);

-- ─────────────────────────────────────────────────────────────
-- APARTMENTS
-- ─────────────────────────────────────────────────────────────
create table apartments (
  id                    uuid primary key default gen_random_uuid(),
  org_id                uuid not null references organizations(id) on delete cascade,
  number                text not null,
  area_m2               numeric(8,2) not null default 0,
  ownership_share_pct   numeric(8,4) not null default 0,
  floor                 int,
  entrance              text,
  rooms                 int,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index apartments_org_id_idx           on apartments(org_id);
create index apartments_org_number_idx       on apartments(org_id, number);

-- ─────────────────────────────────────────────────────────────
-- RESIDENTS
-- ─────────────────────────────────────────────────────────────
create table residents (
  id                  uuid primary key default gen_random_uuid(),
  org_id              uuid not null references organizations(id) on delete cascade,
  apartment_id        uuid references apartments(id) on delete set null,
  name                text not null,
  phone               text not null default '',
  email               text not null default '',
  preferred_contact   preferred_contact not null default 'phone',
  is_owner            boolean not null default false,
  payment_status      payment_status not null default 'paid',
  months_behind       int not null default 0,
  private_notes       text not null default '',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index residents_org_id_idx        on residents(org_id);
create index residents_apartment_id_idx  on residents(apartment_id);
create index residents_phone_idx         on residents(phone);
-- Trigram indexes for fuzzy search
create index residents_name_trgm_idx     on residents using gin(name gin_trgm_ops);

-- ─────────────────────────────────────────────────────────────
-- INTERACTIONS
-- ─────────────────────────────────────────────────────────────
create table interactions (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  resident_id   uuid not null references residents(id) on delete cascade,
  type          interaction_type not null,
  direction     interaction_direction not null default 'outbound',
  subject       text,
  body          text not null default '',
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now()
);

create index interactions_resident_id_created_at_idx on interactions(resident_id, created_at desc);
create index interactions_org_id_idx                 on interactions(org_id);

-- ─────────────────────────────────────────────────────────────
-- VEHICLES
-- ─────────────────────────────────────────────────────────────
create table vehicles (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references organizations(id) on delete cascade,
  resident_id     uuid not null references residents(id) on delete cascade,
  plate_number    text not null,
  make            text not null default '',
  color           text not null default '',
  created_at      timestamptz not null default now()
);

create index vehicles_org_id_idx              on vehicles(org_id);
create index vehicles_resident_id_idx         on vehicles(resident_id);
-- Trigram index for fuzzy plate search
create index vehicles_plate_trgm_idx          on vehicles using gin(plate_number gin_trgm_ops);
-- Exact plate search (case-insensitive)
create index vehicles_plate_lower_idx         on vehicles(lower(plate_number));

-- ─────────────────────────────────────────────────────────────
-- LINKED ITEMS (storage rooms, parking, e-keys, gate remotes)
-- ─────────────────────────────────────────────────────────────
create table linked_items (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references organizations(id) on delete cascade,
  type            linked_item_type not null,
  apartment_id    uuid references apartments(id) on delete set null,
  resident_id     uuid references residents(id) on delete set null,
  identifier      text not null,
  notes           text not null default '',
  created_at      timestamptz not null default now()
);

create index linked_items_org_id_idx     on linked_items(org_id);
create index linked_items_type_idx       on linked_items(org_id, type);
create index linked_items_apartment_idx  on linked_items(apartment_id);
create index linked_items_resident_idx   on linked_items(resident_id);

-- ─────────────────────────────────────────────────────────────
-- ORG SETTINGS
-- ─────────────────────────────────────────────────────────────
create table org_settings (
  id                    uuid primary key default gen_random_uuid(),
  org_id                uuid not null unique references organizations(id) on delete cascade,
  enabled_list_types    text[] not null default '{"storage_room","parking_spot","electronic_key","gate_remote"}',
  locale_preference     text not null default 'et',
  updated_at            timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- UPDATED_AT TRIGGER
-- ─────────────────────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger organizations_updated_at before update on organizations
  for each row execute function set_updated_at();
create trigger apartments_updated_at before update on apartments
  for each row execute function set_updated_at();
create trigger residents_updated_at before update on residents
  for each row execute function set_updated_at();
create trigger org_settings_updated_at before update on org_settings
  for each row execute function set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────
alter table organizations  enable row level security;
alter table members        enable row level security;
alter table apartments     enable row level security;
alter table residents      enable row level security;
alter table interactions   enable row level security;
alter table vehicles       enable row level security;
alter table linked_items   enable row level security;
alter table org_settings   enable row level security;

-- Helper function: returns org_ids the current user is a member of
create or replace function my_org_ids()
returns setof uuid language sql security definer stable as $$
  select org_id from members where user_id = auth.uid();
$$;

-- organizations: member can read, chairman can update
create policy "members can view their orgs"
  on organizations for select
  using (id in (select my_org_ids()));

create policy "members can update their orgs"
  on organizations for update
  using (id in (select my_org_ids()));

-- members: users can only see their own memberships
create policy "users see own memberships"
  on members for select
  using (user_id = auth.uid());

create policy "users can insert own membership"
  on members for insert
  with check (user_id = auth.uid());

-- Generic policy factory for org-scoped tables
-- apartments
create policy "members can select apartments"
  on apartments for select using (org_id in (select my_org_ids()));
create policy "members can insert apartments"
  on apartments for insert with check (org_id in (select my_org_ids()));
create policy "members can update apartments"
  on apartments for update using (org_id in (select my_org_ids()));
create policy "members can delete apartments"
  on apartments for delete using (org_id in (select my_org_ids()));

-- residents
create policy "members can select residents"
  on residents for select using (org_id in (select my_org_ids()));
create policy "members can insert residents"
  on residents for insert with check (org_id in (select my_org_ids()));
create policy "members can update residents"
  on residents for update using (org_id in (select my_org_ids()));
create policy "members can delete residents"
  on residents for delete using (org_id in (select my_org_ids()));

-- interactions
create policy "members can select interactions"
  on interactions for select using (org_id in (select my_org_ids()));
create policy "members can insert interactions"
  on interactions for insert with check (org_id in (select my_org_ids()));
create policy "members can update interactions"
  on interactions for update using (org_id in (select my_org_ids()));
create policy "members can delete interactions"
  on interactions for delete using (org_id in (select my_org_ids()));

-- vehicles
create policy "members can select vehicles"
  on vehicles for select using (org_id in (select my_org_ids()));
create policy "members can insert vehicles"
  on vehicles for insert with check (org_id in (select my_org_ids()));
create policy "members can update vehicles"
  on vehicles for update using (org_id in (select my_org_ids()));
create policy "members can delete vehicles"
  on vehicles for delete using (org_id in (select my_org_ids()));

-- linked_items
create policy "members can select linked_items"
  on linked_items for select using (org_id in (select my_org_ids()));
create policy "members can insert linked_items"
  on linked_items for insert with check (org_id in (select my_org_ids()));
create policy "members can update linked_items"
  on linked_items for update using (org_id in (select my_org_ids()));
create policy "members can delete linked_items"
  on linked_items for delete using (org_id in (select my_org_ids()));

-- org_settings
create policy "members can select org_settings"
  on org_settings for select using (org_id in (select my_org_ids()));
create policy "members can insert org_settings"
  on org_settings for insert with check (org_id in (select my_org_ids()));
create policy "members can update org_settings"
  on org_settings for update using (org_id in (select my_org_ids()));
