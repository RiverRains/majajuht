-- ─────────────────────────────────────────────────────────────
-- DEMO DATA: Tamme 5 KÜ
-- Run this after creating a user account to wire up membership.
-- Replace USER_ID below with your actual auth.users id.
-- ─────────────────────────────────────────────────────────────

-- Variables (replace before running)
\set user_id 'YOUR-USER-UUID-HERE'

-- Organization
insert into organizations (id, name, address, city, reg_code) values
  ('00000000-0000-0000-0000-000000000001', 'Tamme 5 KÜ', 'Tamme 5', 'Tartu', '80123456');

-- Wire up the user as chairman
insert into members (user_id, org_id, role) values
  (:'user_id', '00000000-0000-0000-0000-000000000001', 'chairman');

-- Org settings
insert into org_settings (org_id, enabled_list_types, locale_preference) values
  ('00000000-0000-0000-0000-000000000001',
   '{"storage_room","parking_spot","electronic_key","gate_remote"}',
   'et');

-- Apartments
insert into apartments (id, org_id, number, area_m2, ownership_share_pct, floor, entrance, rooms) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '1',  42.5, 2.12, 1, '1', 2),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', '2',  55.0, 2.75, 1, '1', 3),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', '3',  62.4, 3.12, 2, '1', 3),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', '4',  38.0, 1.90, 2, '1', 1),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', '5',  78.0, 3.90, 3, '1', 4),
  ('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', '6',  42.5, 2.12, 3, '1', 2),
  ('10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', '7',  55.0, 2.75, 1, '2', 3),
  ('10000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', '8',  62.4, 3.12, 2, '2', 3),
  ('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000001', '9',  38.0, 1.90, 2, '2', 1),
  ('10000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', '10', 78.0, 3.90, 3, '2', 4);

-- Residents
insert into residents (id, org_id, apartment_id, name, phone, email, preferred_contact, is_owner, payment_status, months_behind, private_notes) values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000001',
   'Mari Tamm', '+37251234567', 'mari.tamm@gmail.com', 'email', true, 'paid', 0, ''),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000002',
   'Jaan Kask', '+37256789012', 'jaan.kask@mail.ee', 'phone', true, 'paid', 0, 'Tahab alati kõike kirjalikult.'),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000003',
   'Aleksei Petrov', '+37251234999', 'aleksei@gmail.com', 'sms', false, 'debtor', 3, 'Lubas maksta märtsiks. Räägib ainult vene keeles.'),
  ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000004',
   'Galina Smirnova', '+37258880001', 'galina@inbox.lv', 'email', true, 'paid', 0, ''),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000005',
   'Peeter Mägi', '+37253334444', 'peeter.magi@hot.ee', 'phone', true, 'debtor', 1, 'Tihti ei vasta telefonile.'),
  ('20000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000006',
   'Tiina Lepik', '+37256661111', 'tiina.lepik@gmail.com', 'email', true, 'paid', 0, ''),
  ('20000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000007',
   'Dmitri Volkov', '+37259990002', 'dima@gmail.com', 'sms', true, 'paid', 0, ''),
  ('20000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000008',
   'Kristiina Oja', '+37254445555', 'kristiina.oja@mail.ee', 'email', false, 'paid', 0, 'Üürnik, omanik on Oja Kinnisvara OÜ.'),
  ('20000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000009',
   'Viktor Ivanov', '+37252223333', 'viktor@inbox.ru', 'phone', true, 'debtor', 5, 'Pikaajaline võlgnik. Ei vasta. Kaaluda kohtusse pöördumist.'),
  ('20000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000010',
   'Liis Rebane', '+37257778888', 'liis.rebane@gmail.com', 'email', true, 'paid', 0, '');

-- Vehicles
insert into vehicles (org_id, resident_id, plate_number, make, color) values
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', '123ABC', 'Toyota Corolla', 'hall'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', '456DEF', 'Honda Civic', 'must'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000005', '789GHI', 'Volkswagen Passat', 'valge'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000007', '321JKL', 'BMW 3', 'sinine'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000009', '654MNO', 'Lada Vesta', 'punane');

-- Linked items
insert into linked_items (org_id, type, apartment_id, resident_id, identifier, notes) values
  ('00000000-0000-0000-0000-000000000001', 'storage_room',   '10000000-0000-0000-0000-000000000003', null, 'K-14', ''),
  ('00000000-0000-0000-0000-000000000001', 'storage_room',   '10000000-0000-0000-0000-000000000005', null, 'K-05', ''),
  ('00000000-0000-0000-0000-000000000001', 'parking_spot',   '10000000-0000-0000-0000-000000000003', null, 'P-22', ''),
  ('00000000-0000-0000-0000-000000000001', 'parking_spot',   '10000000-0000-0000-0000-000000000007', null, 'P-07', ''),
  ('00000000-0000-0000-0000-000000000001', 'electronic_key', null, '20000000-0000-0000-0000-000000000003', '#0847', ''),
  ('00000000-0000-0000-0000-000000000001', 'electronic_key', null, '20000000-0000-0000-0000-000000000007', '#0312', ''),
  ('00000000-0000-0000-0000-000000000001', 'gate_remote',    null, '20000000-0000-0000-0000-000000000005', 'GR-42', '');

-- Interactions (realistic history for Aleksei Petrov)
insert into interactions (org_id, resident_id, type, direction, subject, body, created_at) values
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003',
   'complaint', 'inbound', 'Parkimisprobleemid', 'Kaebas, et külalisautod võtavad tema koha.',
   now() - interval '5 months'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003',
   'note', 'inbound', null, 'Lubas võlga tasuda märtsiks 2026.',
   now() - interval '4 months'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003',
   'email', 'outbound', 'Kelder õue puhastustööd', 'Teade: Kelderõue puhastustööd 15.02. Palun eemaldage isiklikud asjad.',
   now() - interval '2 months'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003',
   'complaint', 'inbound', 'Remondireservi küsimus', 'Küsis miks remondireserv tõusis. Soovis detailset arvestust.',
   now() - interval '1 month' - interval '3 hours'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003',
   'sms', 'outbound', null, 'Teie korteri (62.4m²) uus remondireservi summa on €31.20/kuu. Muutus kehtib alates 01.03.2026.',
   now() - interval '1 month'),
  -- Viktor (long-term debtor)
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000009',
   'call', 'outbound', null, 'Helistas 3 korda, ei vastanud.',
   now() - interval '3 months'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000009',
   'email', 'outbound', 'Võlateade', 'Saatsin ametliku võlateatise. Tähtaeg 30 päeva.',
   now() - interval '2 months'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000009',
   'note', 'inbound', null, 'Kinnisvaraspetsialist soovitas pöörduda kohtusse kui võlg 6 kuu pärast jätkub.',
   now() - interval '2 weeks');
