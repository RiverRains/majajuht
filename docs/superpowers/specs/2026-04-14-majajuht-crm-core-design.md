# Majajuht MVP — Phase 1 Design Spec
## Resident CRM + Interaction History

**Date:** 2026-04-14  
**Status:** Approved, implementation in progress

---

## Context

Majajuht is a lightweight resident CRM for KÜ (korteriühistu / apartment association) chairmen in Estonia. Replaces WhatsApp, Excel, and paper notices. Target: volunteer chairmen managing 20–60 apartment buildings.

This spec covers Phase 1 only: foundation infrastructure + Priority 1 (Resident CRM) + Priority 2 (Interaction History).

---

## Design Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Database | Supabase (PostgreSQL) | Magic link auth built-in, RLS for multi-tenancy, storage for later phases |
| Multi-tenancy | Shared tables + `org_id` FK + RLS | Standard SaaS pattern, scales to 500+ KÜs |
| Auth | Supabase magic link (chairman only) | Simplest for non-technical users, no passwords |
| Resident access | Token-based signed URLs (no accounts) | Residents won't self-serve; links for read receipts/voting in later phases |
| i18n | next-intl (Estonian + Russian) | URL-based locale routing, server component support |
| UI | shadcn/ui + Tailwind CSS | Modern, customizable, great Next.js support |
| Custom lists | 5 predefined types with toggle | Vehicles, storage rooms, parking spots, e-keys, gate remotes |
| Debt tracking | Manual entry by chairman | Simple status dropdown + months behind. No accounting integration |
| Framework | Next.js 15 (App Router) | Server Components, Server Actions, Vercel hosting |
| Hosting | Vercel | Zero-config Next.js deployment |

---

## Database Schema

### Tables

**organizations** — KÜ entities  
`id, name, address, city, reg_code, apartment_count, created_at, updated_at`

**members** — chairman/board → org  
`id, user_id → auth.users, org_id → organizations, role (chairman|board_member), created_at`

**apartments**  
`id, org_id, number, area_m2, ownership_share_pct, floor, entrance, rooms, created_at, updated_at`

**residents**  
`id, org_id, apartment_id, name, phone, email, preferred_contact (phone|email|sms), is_owner, payment_status (paid|debtor), months_behind (default 0), private_notes, created_at, updated_at`

**interactions**  
`id, org_id, resident_id, type (sms|email|call|note|complaint), direction (inbound|outbound), subject, body, created_by → auth.users, created_at`

**vehicles** — separate table for indexed plate search  
`id, org_id, resident_id, plate_number (indexed+trigram), make, color, created_at`

**linked_items** — polymorphic for predefined types  
`id, org_id, type (storage_room|parking_spot|electronic_key|gate_remote), apartment_id (nullable), resident_id (nullable), identifier, notes, created_at`

**org_settings**  
`id, org_id (unique), enabled_list_types (text[]), locale_preference (default 'et'), updated_at`

### RLS Pattern
Every table: `WHERE org_id IN (SELECT org_id FROM members WHERE user_id = auth.uid())`

### Extensions
- `pg_trgm` — trigram fuzzy search for names and plate numbers

---

## Resident Card Layout

Two-column layout:
- **Header:** Name, apt number, m², ownership share, floor/entrance, debt badge (red if debtor + months), SMS/Email quick action buttons
- **Left column:** Contact info, vehicles, linked items (storage/keys/parking), chairman's private notes (inline editable)
- **Right column:** Interaction timeline — chronological, color-coded by type (blue=SMS, green=email, purple=call, gray=note, amber=complaint)
- **Global search bar** in top navigation — debounced, fuzzy matches residents/apartments/vehicles

---

## Project Structure

```
src/
  app/
    layout.tsx                    — minimal root (no html/body)
    [locale]/
      layout.tsx                  — html/body, next-intl, TooltipProvider
      page.tsx                    — redirect to /residents
      login/page.tsx
      auth/callback/route.ts
      (dashboard)/
        layout.tsx                — sidebar + header + KÜ selector
        page.tsx                  — overview
        residents/page.tsx
        residents/[id]/page.tsx
        apartments/page.tsx
        apartments/[id]/page.tsx
        vehicles/page.tsx
        linked/[type]/page.tsx
        settings/page.tsx
  components/
    ui/                           — shadcn/ui
    layout/                       — sidebar, header, ku-selector
    residents/                    — card, list, form
    apartments/
    search/
    interactions/
  lib/
    supabase/                     — client.ts, server.ts, middleware.ts (Supabase helpers)
    queries/                      — data access (server-side)
    actions/                      — server actions (mutations)
    types/                        — TypeScript types
    validations/                  — zod schemas
  i18n/
    routing.ts, request.ts, navigation.ts
  messages/
    et.json, ru.json
  proxy.ts                        — next-intl locale routing (renamed from middleware)
supabase/
  migrations/001_initial_schema.sql
  seed.sql
```

---

## Supabase Project

- **URL:** https://ehubadjrnhyyzlkcpquu.supabase.co
- **Account:** New account created for Majajuht (separate from existing projects)
