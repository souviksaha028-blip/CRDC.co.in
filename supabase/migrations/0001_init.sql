-- CRDC database schema
-- Run in Supabase SQL editor, or with `supabase db push`.
-- Every table has Row Level Security. Public visitors can read only published content.
-- All writes from visitors go through server routes using the service role, never directly.

create extension if not exists btree_gist;
create extension if not exists pgcrypto;

-- ===================================================================
-- Roles and staff
-- ===================================================================
create type staff_role as enum ('owner', 'manager', 'editor', 'viewer');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  role staff_role,                     -- null = ordinary user, not staff
  created_at timestamptz not null default now()
);

create or replace function staff_role_of(uid uuid) returns staff_role
language sql stable security definer set search_path = public as
$$ select role from profiles where id = uid $$;

-- level helpers: owner > manager > editor > viewer
create or replace function is_staff(min staff_role default 'viewer') returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select case role when 'owner' then 4 when 'manager' then 3 when 'editor' then 2 when 'viewer' then 1 end
       from profiles where id = auth.uid())
    >= case min when 'owner' then 4 when 'manager' then 3 when 'editor' then 2 when 'viewer' then 1 end,
    false)
$$;

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ===================================================================
-- Site settings and editable page content
-- ===================================================================
create table site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,   -- contact, colours, nav, SEO, social links
  updated_at timestamptz not null default now()
);

-- Free-form editable blocks for Home, About, Founder, etc.
create table page_blocks (
  id uuid primary key default gen_random_uuid(),
  page text not null,                         -- 'home' | 'about' | 'founder' | ...
  key text not null,                          -- 'hero', 'mission', 'statement' ...
  title text,
  body_html text,
  data jsonb not null default '{}'::jsonb,
  sort int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (page, key)
);

-- Institutional history timeline: milestones, memories, photographs
create table history_entries (
  id uuid primary key default gen_random_uuid(),
  year int,
  date_label text,                            -- '1990s', 'June 2019'
  title text not null,
  body_html text,
  image_url text,
  image_caption text,
  kind text not null default 'milestone',     -- milestone | memory | development
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Founder CV entries
create table cv_entries (
  id uuid primary key default gen_random_uuid(),
  section text not null,                      -- education | position | exhibition | award | workshop | research
  year text,
  title text not null,
  place text,
  detail text,
  sort int not null default 0,
  published boolean not null default true
);

-- ===================================================================
-- Media library
-- ===================================================================
create table media (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  storage_path text,
  kind text not null default 'image',         -- image | video | document
  alt text,
  caption text,
  width int, height int,
  created_at timestamptz not null default now()
);

-- ===================================================================
-- Consultancy services, availability, bookings
-- ===================================================================
create table service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  intro text,
  sort int not null default 0,
  active boolean not null default true
);

create table services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references service_categories on delete set null,
  slug text unique not null,
  name text not null,
  summary text,
  description_html text,
  topics text[] not null default '{}',
  audience text,
  duration_min int not null default 60 check (duration_min between 15 and 480),
  modes text[] not null default '{online,in_person}',   -- online | in_person
  price_inr int not null check (price_inr >= 0),        -- whole rupees
  price_intl_usd int,                                    -- optional display price for international clients
  requires_quote boolean not null default false,
  sort int not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create trigger services_touch before update on services for each row execute function touch_updated_at();

create table booking_settings (
  id int primary key default 1 check (id = 1),
  timezone text not null default 'Asia/Kolkata',
  min_notice_hours int not null default 24,
  horizon_days int not null default 60,
  buffer_min int not null default 15,
  max_per_day int not null default 4,
  slot_step_min int not null default 30,
  hold_minutes int not null default 15,
  cancellation_policy text,
  in_person_address text
);
insert into booking_settings (id) values (1);

-- Weekly opening hours (several windows per weekday allowed)
create table availability_rules (
  id uuid primary key default gen_random_uuid(),
  weekday int not null check (weekday between 0 and 6),  -- 0 = Sunday
  start_time time not null,
  end_time time not null check (end_time > start_time),
  modes text[] not null default '{online,in_person}'
);

-- Date exceptions: holidays (closed) or special hours
create table availability_overrides (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  closed boolean not null default true,
  start_time time,
  end_time time,
  note text
);
create index on availability_overrides (date);

create type booking_status as enum ('held', 'confirmed', 'cancelled', 'expired', 'completed', 'needs_attention');

create table customers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text,
  phone text,
  country text,
  notes text,
  created_at timestamptz not null default now()
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  service_id uuid not null references services,
  customer_id uuid not null references customers,
  mode text not null check (mode in ('online','in_person')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  block tstzrange not null,                  -- session + buffer, used for conflict prevention
  customer_timezone text,
  requirement text,
  attachments text[] not null default '{}',  -- storage paths in private bucket
  price_inr int not null,
  status booking_status not null default 'held',
  held_until timestamptz,
  meeting_link text,
  admin_notes text,
  created_at timestamptz not null default now(),
  -- Two live bookings can never overlap (including the buffer)
  constraint no_double_booking exclude using gist (block with &&)
    where (status in ('held', 'confirmed'))
);
create index on bookings (starts_at);

-- Atomically expire stale holds, enforce daily maximum, and create a hold.
create or replace function create_booking_hold(
  p_ref text, p_service uuid, p_customer uuid, p_mode text,
  p_start timestamptz, p_end timestamptz, p_buffer_min int,
  p_tz text, p_requirement text, p_attachments text[], p_price int,
  p_hold_minutes int, p_max_per_day int, p_studio_tz text
) returns bookings
language plpgsql security definer set search_path = public as $$
declare b bookings; day_count int;
begin
  update bookings set status = 'expired'
   where status = 'held' and held_until < now();

  select count(*) into day_count from bookings
   where status in ('held','confirmed')
     and (starts_at at time zone p_studio_tz)::date = (p_start at time zone p_studio_tz)::date;
  if day_count >= p_max_per_day then
    raise exception 'DAY_FULL';
  end if;

  insert into bookings (ref, service_id, customer_id, mode, starts_at, ends_at, block,
    customer_timezone, requirement, attachments, price_inr, status, held_until)
  values (p_ref, p_service, p_customer, p_mode, p_start, p_end,
    tstzrange(p_start, p_end + make_interval(mins => p_buffer_min), '[)'),
    p_tz, p_requirement, coalesce(p_attachments, '{}'), p_price, 'held',
    now() + make_interval(mins => p_hold_minutes))
  returning * into b;
  return b;
exception when exclusion_violation then
  raise exception 'SLOT_TAKEN';
end $$;

-- ===================================================================
-- Artworks, orders
-- ===================================================================
create type price_mode as enum ('show', 'on_request', 'hidden');
create type artwork_status as enum ('available', 'reserved', 'sold', 'not_for_sale', 'archived');

create table artworks (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  artist text not null default 'Souvik Saha',
  year int,
  series text,
  category text not null,          -- painting | drawing | sculpture | marble | edition | print | experimental | research
  medium text,
  materials text,
  dimensions text,
  description_html text,
  concept_html text,
  edition text,
  price_inr int,
  price_mode price_mode not null default 'on_request',
  status artwork_status not null default 'available',
  reserved_until timestamptz,
  images jsonb not null default '[]'::jsonb,   -- [{url, alt, caption}]
  shipping_note text,
  certificate boolean not null default true,
  featured boolean not null default false,
  in_shop boolean not null default true,
  sort int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
create trigger artworks_touch before update on artworks for each row execute function touch_updated_at();

create type order_status as enum ('pending_payment', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded', 'needs_attention');

create table orders (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  customer_id uuid not null references customers,
  shipping_address jsonb not null,
  subtotal_inr int not null,
  shipping_inr int not null default 0,
  total_inr int not null,
  status order_status not null default 'pending_payment',
  tracking_carrier text,
  tracking_number text,
  admin_notes text,
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  artwork_id uuid not null references artworks,
  title text not null,
  price_inr int not null
);

-- Reserve artworks for checkout; fails if any is no longer available.
create or replace function reserve_artworks(p_ids uuid[], p_minutes int) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update artworks set status = 'available', reserved_until = null
   where status = 'reserved' and reserved_until < now();
  update artworks set status = 'reserved', reserved_until = now() + make_interval(mins => p_minutes)
   where id = any(p_ids) and status = 'available' and price_mode = 'show' and in_shop;
  get diagnostics n = row_count;
  if n <> array_length(p_ids, 1) then
    raise exception 'ARTWORK_UNAVAILABLE';
  end if;
  return n;
end $$;

-- ===================================================================
-- Enquiries: commissions, custom materials, collaborations, contact
-- ===================================================================
create type enquiry_kind as enum ('commission', 'material', 'collaboration', 'contact', 'research_submission', 'artwork');
create type enquiry_status as enum ('new', 'in_review', 'quoted', 'accepted', 'in_progress', 'completed', 'declined', 'archived');

create table enquiries (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  kind enquiry_kind not null,
  customer_id uuid not null references customers,
  subject text,
  details jsonb not null default '{}'::jsonb,   -- structured answers from the form
  message text,
  attachments text[] not null default '{}',
  status enquiry_status not null default 'new',
  admin_notes text,
  created_at timestamptz not null default now()
);

-- Admin-controlled pricing for custom materials (indicative estimates only)
create table material_pricing (
  id uuid primary key default gen_random_uuid(),
  category text not null,                -- natural_pigment | dye | marble_colour | surface_prep | medium | texture | research
  name text not null,
  unit text not null default 'g',
  base_price_inr int,                    -- null = always quotation
  min_qty numeric,
  complexity jsonb not null default '{"standard":1,"advanced":1.5,"research":null}'::jsonb,
  research_hour_inr int,
  lead_time_days int,
  quote_only boolean not null default false,
  active boolean not null default true,
  sort int not null default 0
);

create type quote_status as enum ('draft', 'sent', 'accepted', 'deposit_paid', 'paid', 'expired', 'cancelled');

create table quotes (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  token text unique not null default encode(gen_random_bytes(18), 'hex'),  -- secret link for the customer
  enquiry_id uuid references enquiries on delete set null,
  customer_id uuid not null references customers,
  title text not null,
  lines jsonb not null default '[]'::jsonb,     -- [{label, qty, unit_price_inr}]
  notes text,
  total_inr int not null,
  deposit_percent int not null default 50 check (deposit_percent between 0 and 100),
  valid_until date,
  status quote_status not null default 'draft',
  created_at timestamptz not null default now()
);

-- ===================================================================
-- Payments (one table for bookings, orders, quote deposits, workshops)
-- ===================================================================
create type payment_status as enum ('created', 'authorized', 'captured', 'failed', 'refunded');

create table payments (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('booking','order','quote','workshop')),
  ref_id uuid not null,
  razorpay_order_id text unique not null,
  razorpay_payment_id text unique,
  amount_inr int not null,
  currency text not null default 'INR',
  status payment_status not null default 'created',
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger payments_touch before update on payments for each row execute function touch_updated_at();

-- ===================================================================
-- Journal, research, concepts, gallery
-- ===================================================================
create type publish_status as enum ('draft', 'scheduled', 'published', 'archived');

create table posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text,
  body_html text,
  cover_url text,
  category text not null default 'Studio',
  tags text[] not null default '{}',
  status publish_status not null default 'draft',
  publish_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger posts_touch before update on posts for each row execute function touch_updated_at();
create index on posts (status, publish_at desc);

create type evidence_level as enum ('hypothesis', 'preliminary', 'verified');

create table research_projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subject text,
  abstract text,
  question text,
  background_html text,
  methodology_html text,
  materials text,
  process_html text,
  observations_html text,
  results_html text,
  future_html text,
  references_html text,
  evidence evidence_level not null default 'hypothesis',
  stage text not null default 'ongoing',    -- ongoing | paused | concluded
  images jsonb not null default '[]'::jsonb,
  status publish_status not null default 'draft',
  publish_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger research_touch before update on research_projects for each row execute function touch_updated_at();

-- Dated notes inside a research project, each with its own evidence level
create table research_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references research_projects on delete cascade,
  title text not null,
  body_html text,
  evidence evidence_level not null default 'preliminary',
  images jsonb not null default '[]'::jsonb,
  noted_on date not null default current_date,
  published boolean not null default true
);

create table materials_encyclopedia (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  family text,                       -- earth | mineral | organic dye | stone | binder ...
  colour_index text,
  origin text,
  properties text,
  safety text,
  notes_html text,
  evidence evidence_level not null default 'preliminary',
  published boolean not null default true
);

create table concepts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  epigraph text,
  body_html text,
  image_url text,
  sort int not null default 0,
  status publish_status not null default 'published'
);

create table gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,    -- painting | drawing | sculpture | marble | installation | experiment | research | sketchbook | process | video
  year int,
  medium text,
  dimensions text,
  caption text,
  media_url text not null,
  video_url text,
  artwork_id uuid references artworks on delete set null,
  sort int not null default 0,
  published boolean not null default true
);

-- ===================================================================
-- Education, collaboration projects, membership (future)
-- ===================================================================
create table workshops (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  kind text not null default 'workshop',      -- workshop | course | talk | discussion | private
  summary text,
  description_html text,
  starts_at timestamptz,
  ends_at timestamptz,
  location text,
  mode text not null default 'in_person',
  capacity int not null default 12,
  price_inr int not null default 0,
  group_size text,                            -- 'individual' | 'group'
  status publish_status not null default 'draft'
);

create table workshop_registrations (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  workshop_id uuid not null references workshops,
  customer_id uuid not null references customers,
  seats int not null default 1 check (seats between 1 and 10),
  amount_inr int not null,
  status text not null default 'pending_payment',  -- pending_payment | confirmed | cancelled
  created_at timestamptz not null default now()
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  kind text,                -- exhibition | collaboration | public art | residency | publication
  partners text,
  year int,
  summary text,
  body_html text,
  image_url text,
  published boolean not null default true
);

create table publications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text,                -- paper | essay | catalogue | lecture
  year int,
  summary text,
  file_url text,
  members_only boolean not null default false,
  published boolean not null default true
);

-- Prepared for Phase 5 memberships
create table membership_plans (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  audience text,            -- student | research | professional
  price_inr_year int,
  benefits text[] not null default '{}',
  active boolean not null default false
);
create table memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  plan_id uuid references membership_plans,
  status text not null default 'inactive',
  renews_on date
);

create table newsletter (
  email text primary key,
  created_at timestamptz not null default now()
);

create table audit_log (
  id bigserial primary key,
  actor uuid,
  action text not null,
  target text,
  detail jsonb,
  at timestamptz not null default now()
);

-- ===================================================================
-- Row Level Security
-- ===================================================================
do $$
declare t text;
begin
  foreach t in array array['profiles','site_settings','page_blocks','history_entries','cv_entries','media',
    'service_categories','services','booking_settings','availability_rules','availability_overrides','customers',
    'bookings','artworks','orders','order_items','enquiries','material_pricing','quotes','payments','posts',
    'research_projects','research_notes','materials_encyclopedia','concepts','gallery_items','workshops',
    'workshop_registrations','projects','publications','membership_plans','memberships','newsletter','audit_log']
  loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

-- Public read of published content
create policy "public read" on site_settings for select using (true);
create policy "public read" on page_blocks for select using (published or is_staff());
create policy "public read" on history_entries for select using (published or is_staff());
create policy "public read" on cv_entries for select using (published or is_staff());
create policy "public read" on media for select using (true);
create policy "public read" on service_categories for select using (active or is_staff());
create policy "public read" on services for select using (active or is_staff());
create policy "public read" on booking_settings for select using (true);
create policy "public read" on availability_rules for select using (true);
create policy "public read" on availability_overrides for select using (true);
create policy "public read" on artworks for select using (published or is_staff());
create policy "public read" on material_pricing for select using (active or is_staff());
create policy "public read" on posts for select using ((status = 'published' or (status = 'scheduled' and publish_at <= now())) or is_staff());
create policy "public read" on research_projects for select using ((status = 'published' or (status = 'scheduled' and publish_at <= now())) or is_staff());
create policy "public read" on research_notes for select using (published or is_staff());
create policy "public read" on materials_encyclopedia for select using (published or is_staff());
create policy "public read" on concepts for select using (status = 'published' or is_staff());
create policy "public read" on gallery_items for select using (published or is_staff());
create policy "public read" on workshops for select using (status = 'published' or is_staff());
create policy "public read" on projects for select using (published or is_staff());
create policy "public read" on publications for select using ((published and not members_only) or is_staff());
create policy "public read" on membership_plans for select using (active or is_staff());

-- Editors manage content
do $$
declare t text;
begin
  foreach t in array array['page_blocks','history_entries','cv_entries','media','posts','research_projects',
    'research_notes','materials_encyclopedia','concepts','gallery_items','projects','publications']
  loop
    execute format('create policy "editor write" on %I for all using (is_staff(''editor'')) with check (is_staff(''editor''))', t);
  end loop;
  -- Managers run the business side
  foreach t in array array['service_categories','services','booking_settings','availability_rules','availability_overrides',
    'artworks','material_pricing','workshops','membership_plans']
  loop
    execute format('create policy "manager write" on %I for all using (is_staff(''manager'')) with check (is_staff(''manager''))', t);
  end loop;
  -- Private business records: staff read, managers write
  foreach t in array array['customers','bookings','orders','order_items','enquiries','quotes','payments',
    'workshop_registrations','memberships','newsletter']
  loop
    execute format('create policy "staff read" on %I for select using (is_staff(''viewer''))', t);
    execute format('create policy "manager write" on %I for all using (is_staff(''manager'')) with check (is_staff(''manager''))', t);
  end loop;
end $$;

create policy "owner settings" on site_settings for all using (is_staff('owner')) with check (is_staff('owner'));
create policy "self read" on profiles for select using (id = auth.uid() or is_staff('owner'));
create policy "owner roles" on profiles for update using (is_staff('owner')) with check (is_staff('owner'));
create policy "staff read" on audit_log for select using (is_staff('manager'));

-- ===================================================================
-- Storage buckets
-- ===================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 104857600, array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm','application/pdf']),
  ('enquiry-uploads', 'enquiry-uploads', false, 20971520, array['image/jpeg','image/png','image/webp','image/heic','application/pdf'])
on conflict (id) do nothing;

create policy "public media read" on storage.objects for select using (bucket_id = 'media');
create policy "editor media write" on storage.objects for insert with check (bucket_id = 'media' and is_staff('editor'));
create policy "editor media update" on storage.objects for update using (bucket_id = 'media' and is_staff('editor'));
create policy "editor media delete" on storage.objects for delete using (bucket_id = 'media' and is_staff('editor'));
create policy "staff read uploads" on storage.objects for select using (bucket_id = 'enquiry-uploads' and is_staff('viewer'));
-- Visitors upload to enquiry-uploads only through signed upload URLs issued by the server.
