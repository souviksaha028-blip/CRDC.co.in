-- CRDC fresh build additions. Run once in the Supabase SQL editor, after 0001_init.sql.
-- Only adds; nothing existing is removed or changed. Safe to run again.

-- Clients manage their own booking (reschedule / cancel) through a private link.
alter table bookings add column if not exists manage_token text unique default encode(gen_random_bytes(18), 'hex');
alter table bookings add column if not exists reschedule_count int not null default 0;
update bookings set manage_token = encode(gen_random_bytes(18), 'hex') where manage_token is null;
alter table booking_settings add column if not exists change_cutoff_hours int not null default 48;

-- Frequently asked questions, edited in Admin.
create table if not exists faqs (
  id uuid primary key default gen_random_uuid(),
  topic text not null default 'General',
  question text not null,
  answer_html text,
  sort int not null default 0,
  published boolean not null default true
);
alter table faqs enable row level security;
drop policy if exists "public read" on faqs;
create policy "public read" on faqs for select using (published or is_staff());
drop policy if exists "editor write" on faqs;
create policy "editor write" on faqs for all using (is_staff('editor')) with check (is_staff('editor'));

-- People who want to hear when memberships open.
create table if not exists membership_interest (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text,
  plan_slug text,
  note text,
  created_at timestamptz not null default now(),
  unique (email, plan_slug)
);
alter table membership_interest enable row level security;
drop policy if exists "staff read" on membership_interest;
create policy "staff read" on membership_interest for select using (is_staff('viewer'));
drop policy if exists "manager write" on membership_interest;
create policy "manager write" on membership_interest for all using (is_staff('manager')) with check (is_staff('manager'));
