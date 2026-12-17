-- =====================================================================
-- Best Solutions: core database (day 1)
-- Tables, sign-up trigger, guards and Row Level Security (RLS).
-- Booking actions (create / accept / OTP start + finish) are added on day 2
-- as server functions, so apps can never change a booking directly.
-- =====================================================================

-- ---------- types ----------
create type public.app_role as enum ('customer', 'partner', 'staff', 'admin');
create type public.partner_status as enum ('draft', 'submitted', 'approved', 'rejected');
create type public.booking_status as enum ('requested', 'accepted', 'completed', 'cancelled');
create type public.job_stage as enum ('waiting', 'on_the_way', 'arrived', 'started');
create type public.payment_mode as enum ('cash', 'online');
create type public.check_status as enum ('pending', 'verified', 'rejected');
create type public.ticket_status as enum ('open', 'in_progress', 'resolved');
create type public.ticket_priority as enum ('high', 'medium', 'low');
create type public.bill_status as enum ('unpaid', 'pending', 'approved', 'rejected');

-- ---------- shared trigger: updated_at ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- =====================================================================
-- People
-- =====================================================================

-- One row per signed-up user (customers, partners and office staff).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null default 'customer',
  full_name text not null default '',
  phone text,
  email text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (role);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Role helpers. SECURITY DEFINER so RLS policies can use them without recursion.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('staff', 'admin'));
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Customers: WhatsApp number check status.
create sequence public.customer_code_seq;
create table public.customers (
  id uuid primary key references public.profiles (id) on delete cascade,
  customer_code text not null unique default 'BSC-' || lpad(nextval('public.customer_code_seq')::text, 5, '0'),
  whatsapp_verified boolean not null default false,
  verified_phone text,
  verified_by uuid references public.profiles (id),
  verified_at timestamptz,
  blocked boolean not null default false,
  created_at timestamptz not null default now()
);

-- Service partners: profile, services, bank / UPI, approval and availability.
create sequence public.partner_code_seq;
create table public.partners (
  id uuid primary key references public.profiles (id) on delete cascade,
  partner_code text not null unique default 'BSP-' || lpad(nextval('public.partner_code_seq')::text, 5, '0'),
  photo_path text,
  alt_phone text,
  gender text check (gender in ('male', 'female', 'other')),
  address_line text,
  city text not null default 'Anand',
  state text not null default 'Gujarat',
  pincode text,
  service_ids text[] not null default '{}',
  other_service text,
  bank_holder text,
  bank_account text,
  bank_ifsc text,
  upi_id text,
  status public.partner_status not null default 'draft',
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles (id),
  reject_reason text,
  online boolean not null default false,
  availability jsonb not null default '{"days":[true,true,true,true,true,true,false],"from":"09:00","to":"20:00","off":[]}',
  training_done text[] not null default '{}',
  last_lat double precision,
  last_lng double precision,
  last_seen_at timestamptz,
  rating numeric(2, 1),
  rating_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index partners_status_idx on public.partners (status, online);
create index partners_services_idx on public.partners using gin (service_ids);
create trigger partners_updated_at before update on public.partners
  for each row execute function public.set_updated_at();

-- Partner KYC documents (files live in Storage; this is the list).
create table public.partner_documents (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id) on delete cascade,
  doc_key text not null check (doc_key in ('aadhaar', 'pan', 'bank', 'address', 'skill', 'police', 'photos')),
  storage_path text not null,
  file_name text not null,
  size_bytes integer,
  created_at timestamptz not null default now()
);
create index partner_documents_partner_idx on public.partner_documents (partner_id);

-- New user → profile + customer or partner row. The role comes from the app that signed
-- them up ("app" in the sign-up metadata). Nobody can sign up as staff or admin.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_app text := coalesce(new.raw_user_meta_data ->> 'app', 'customer');
  v_phone text := right(regexp_replace(coalesce(new.raw_user_meta_data ->> 'phone', ''), '\D', '', 'g'), 10);
begin
  insert into public.profiles (id, role, full_name, phone, email)
  values (
    new.id,
    case when v_app = 'partner' then 'partner'::public.app_role else 'customer'::public.app_role end,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    nullif(v_phone, ''),
    new.email
  );
  if v_app = 'partner' then
    insert into public.partners (id, bank_holder) values (new.id, new.raw_user_meta_data ->> 'full_name');
  else
    insert into public.customers (id) values (new.id);
  end if;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Users may edit their own name / phone, but never their role or email (staff decide roles).
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new; -- SQL editor / service role / owner
  end if;
  if new.role is distinct from old.role then
    raise exception 'Only the owner can change roles';
  end if;
  if not public.is_staff() and (new.email is distinct from old.email or new.id is distinct from old.id) then
    raise exception 'You cannot change this field';
  end if;
  return new;
end;
$$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Partners may edit their own profile, submit it for review, and go online once approved.
-- Approval fields are for staff only.
create or replace function public.guard_partner_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null or public.is_staff() then
    return new;
  end if;
  if new.status is distinct from old.status then
    if old.status in ('draft', 'rejected') and new.status = 'submitted' then
      new.submitted_at := now();
      new.reject_reason := null;
    else
      raise exception 'You cannot change your approval status';
    end if;
  end if;
  if new.partner_code is distinct from old.partner_code
     or new.reviewed_at is distinct from old.reviewed_at
     or new.reviewed_by is distinct from old.reviewed_by
     or new.rating is distinct from old.rating
     or new.rating_count is distinct from old.rating_count
     or (new.reject_reason is distinct from old.reject_reason and new.status <> 'submitted') then
    raise exception 'You cannot change this field';
  end if;
  if new.online and new.status <> 'approved' then
    raise exception 'You can go online after your profile is approved';
  end if;
  return new;
end;
$$;
create trigger partners_guard before update on public.partners
  for each row execute function public.guard_partner_update();

-- WhatsApp number checks (office verifies by hand; later a webhook does it).
create table public.number_checks (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  phone text not null,
  code text not null check (code ~ '^\d{4}$'),
  status public.check_status not null default 'pending',
  reason text,
  asked_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz
);
create unique index number_checks_one_pending on public.number_checks (customer_id) where status = 'pending';
create index number_checks_status_idx on public.number_checks (status, asked_at);

-- =====================================================================
-- Catalogue and settings (public: the apps show them before sign-in)
-- =====================================================================
create table public.categories (
  id text primary key,
  name text not null,
  short text not null,
  description text not null default '',
  icon text not null default 'wrench',
  image_url text,
  sort integer not null default 0,
  active boolean not null default true
);

create table public.services (
  id text primary key,
  category_id text not null references public.categories (id) on update cascade,
  name text not null,
  description text not null default '',
  price integer not null default 0 check (price >= 0),
  duration text not null default '',
  icon text not null default 'wrench',
  image_url text,
  popular boolean not null default false,
  sort integer not null default 0,
  active boolean not null default true
);
create index services_category_idx on public.services (category_id, sort);

-- Owner's rules the admin can change: visit fees, far areas, business contacts...
create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- =====================================================================
-- Bookings
-- =====================================================================
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  label text not null default 'Home',
  house text not null,
  area text not null,
  landmark text,
  city text not null default 'Anand',
  state text not null default 'Gujarat',
  pincode text not null check (pincode ~ '^\d{6}$'),
  lat double precision,
  lng double precision,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index addresses_customer_idx on public.addresses (customer_id);

create sequence public.booking_no_seq start 48001;
create table public.bookings (
  id text primary key default 'BS-' || nextval('public.booking_no_seq')::text,
  customer_id uuid not null references public.customers (id),
  partner_id uuid references public.partners (id),
  service_id text not null references public.services (id) on update cascade,
  service_name text not null,
  address_id uuid references public.addresses (id) on delete set null,
  address_text text not null,
  lat double precision,
  lng double precision,
  work_day date not null,
  slot_hour smallint check (slot_hour between 0 and 23),
  instant boolean not null default false,
  status public.booking_status not null default 'requested',
  stage public.job_stage not null default 'waiting',
  service_price integer not null default 0,
  visit_charge integer not null default 0,
  discount integer not null default 0,
  total integer not null default 0,
  coupon_code text,
  problem_note text,
  problem_photos text[] not null default '{}',
  -- First booking waits while the office checks the customer's WhatsApp number.
  verifying boolean not null default false,
  phone_verified boolean not null default false,
  -- Unverified customer: the partner calls to confirm before going.
  new_customer boolean not null default false,
  call_confirmed_at timestamptz,
  -- Partners the request was sent to (first to accept wins), and who declined / missed it.
  notified uuid[] not null default '{}',
  declined_by uuid[] not null default '{}',
  missed_by uuid[] not null default '{}',
  requested_at timestamptz,
  assigned_by_phone boolean not null default false,
  paid boolean not null default false,
  paid_by public.payment_mode,
  commission_paid boolean not null default false,
  cancel_note text,
  cancelled_by uuid references public.profiles (id),
  booked_at timestamptz not null default now(),
  accepted_at timestamptz,
  on_the_way_at timestamptz,
  arrived_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  paid_at timestamptz,
  cancelled_at timestamptz,
  updated_at timestamptz not null default now()
);
create index bookings_customer_idx on public.bookings (customer_id, booked_at desc);
create index bookings_partner_idx on public.bookings (partner_id, booked_at desc);
create index bookings_status_idx on public.bookings (status, booked_at desc);
create index bookings_notified_idx on public.bookings using gin (notified);
create trigger bookings_updated_at before update on public.bookings
  for each row execute function public.set_updated_at();

-- Job OTPs live apart from bookings so partners can never read them.
create table public.booking_otps (
  booking_id text primary key references public.bookings (id) on delete cascade,
  start_otp text not null check (start_otp ~ '^\d{4}$'),
  end_otp text not null check (end_otp ~ '^\d{4}$'),
  start_attempts smallint not null default 0,
  end_attempts smallint not null default 0
);

-- Timeline shown in the admin booking drawer.
create table public.booking_events (
  id bigint generated always as identity primary key,
  booking_id text not null references public.bookings (id) on delete cascade,
  kind text not null,
  note text,
  actor_id uuid references public.profiles (id),
  created_at timestamptz not null default now()
);
create index booking_events_booking_idx on public.booking_events (booking_id, created_at);

create table public.chat_messages (
  id bigint generated always as identity primary key,
  booking_id text not null references public.bookings (id) on delete cascade,
  sender_id uuid not null references public.profiles (id),
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index chat_messages_booking_idx on public.chat_messages (booking_id, created_at);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id text not null unique references public.bookings (id) on delete cascade,
  customer_id uuid not null references public.customers (id),
  partner_id uuid references public.partners (id),
  service_id text references public.services (id) on update cascade,
  rating smallint not null check (rating between 1 and 5),
  body text not null default '',
  tags text[] not null default '{}',
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index reviews_partner_idx on public.reviews (partner_id, created_at desc);

-- =====================================================================
-- Support, money, marketing, devices
-- =====================================================================
create sequence public.ticket_no_seq start 1001;
create table public.tickets (
  id text primary key default 'T-' || nextval('public.ticket_no_seq')::text,
  customer_id uuid not null references public.customers (id),
  booking_id text references public.bookings (id) on delete set null,
  partner_id uuid references public.partners (id),
  issue text not null,
  details text,
  priority public.ticket_priority not null default 'medium',
  status public.ticket_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tickets_status_idx on public.tickets (status, created_at desc);
create trigger tickets_updated_at before update on public.tickets
  for each row execute function public.set_updated_at();

-- 'customer' / 'office' messages are shown to the customer; 'note' is office-only.
create table public.ticket_messages (
  id bigint generated always as identity primary key,
  ticket_id text not null references public.tickets (id) on delete cascade,
  author_id uuid references public.profiles (id),
  kind text not null check (kind in ('customer', 'office', 'note')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index ticket_messages_ticket_idx on public.ticket_messages (ticket_id, created_at);

-- Monthly app-fee bill per partner (₹50 × completed jobs), paid by UPI.
create table public.fee_bills (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  jobs integer not null default 0,
  amount integer not null default 0,
  booking_ids text[] not null default '{}',
  status public.bill_status not null default 'unpaid',
  method text,
  reference text,
  paid_at timestamptz,
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (partner_id, month)
);

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  description text not null default '',
  discount_type text not null default 'flat' check (discount_type in ('flat', 'percent')),
  value integer not null check (value > 0),
  min_order integer not null default 0,
  max_discount integer,
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit integer,
  used_count integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Expo push tokens per phone.
create table public.push_tokens (
  token text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  app text not null check (app in ('customer', 'partner')),
  updated_at timestamptz not null default now()
);
create index push_tokens_user_idx on public.push_tokens (user_id);

-- Messages the office sent from the admin "Notifications" page.
create table public.broadcasts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience text not null check (audience in ('customers', 'partners', 'everyone')),
  channel text not null default 'push',
  sent_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

-- =====================================================================
-- Permissions: what each kind of visitor may touch. RLS filters the rows.
-- =====================================================================
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
grant select on public.categories, public.services, public.app_settings to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.partners enable row level security;
alter table public.partner_documents enable row level security;
alter table public.number_checks enable row level security;
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.app_settings enable row level security;
alter table public.addresses enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_otps enable row level security;
alter table public.booking_events enable row level security;
alter table public.chat_messages enable row level security;
alter table public.reviews enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_messages enable row level security;
alter table public.fee_bills enable row level security;
alter table public.coupons enable row level security;
alter table public.push_tokens enable row level security;
alter table public.broadcasts enable row level security;

-- profiles
create policy "profiles: own or staff can read" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));
create policy "profiles: own or staff can update" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()))
  with check (id = (select auth.uid()) or (select public.is_staff()));

-- customers (verification fields are set by staff only)
create policy "customers: own or staff can read" on public.customers for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));
create policy "customers: staff can update" on public.customers for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- partners (approval fields are protected by the guard trigger)
create policy "partners: own or staff can read" on public.partners for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));
create policy "partners: own or staff can update" on public.partners for update to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()))
  with check (id = (select auth.uid()) or (select public.is_staff()));

-- partner documents
create policy "partner docs: own or staff can read" on public.partner_documents for select to authenticated
  using (partner_id = (select auth.uid()) or (select public.is_staff()));
create policy "partner docs: own can add" on public.partner_documents for insert to authenticated
  with check (partner_id = (select auth.uid()));
create policy "partner docs: own or staff can delete" on public.partner_documents for delete to authenticated
  using (partner_id = (select auth.uid()) or (select public.is_staff()));

-- number checks
create policy "number checks: own or staff can read" on public.number_checks for select to authenticated
  using (customer_id = (select auth.uid()) or (select public.is_staff()));
create policy "number checks: own can ask" on public.number_checks for insert to authenticated
  with check (customer_id = (select auth.uid()) and status = 'pending' and reviewed_by is null);
create policy "number checks: staff can update" on public.number_checks for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- catalogue + settings: everyone reads active items, staff edit
create policy "categories: anyone reads active" on public.categories for select to anon, authenticated
  using (active or (select public.is_staff()));
create policy "categories: staff edit" on public.categories for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "services: anyone reads active" on public.services for select to anon, authenticated
  using (active or (select public.is_staff()));
create policy "services: staff edit" on public.services for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "settings: anyone reads" on public.app_settings for select to anon, authenticated
  using (true);
create policy "settings: staff edit" on public.app_settings for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- addresses
create policy "addresses: own or staff can read" on public.addresses for select to authenticated
  using (customer_id = (select auth.uid()) or (select public.is_staff()));
create policy "addresses: own can add" on public.addresses for insert to authenticated
  with check (customer_id = (select auth.uid()));
create policy "addresses: own can update" on public.addresses for update to authenticated
  using (customer_id = (select auth.uid())) with check (customer_id = (select auth.uid()));
create policy "addresses: own can delete" on public.addresses for delete to authenticated
  using (customer_id = (select auth.uid()));

-- bookings: customers and the assigned partner read; changes go through server functions (day 2)
create policy "bookings: customer, assigned partner or staff can read" on public.bookings for select to authenticated
  using (customer_id = (select auth.uid()) or partner_id = (select auth.uid()) or (select public.is_staff()));
create policy "bookings: staff can update" on public.bookings for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- OTPs: only the booking's customer (and staff, for support). Never partners.
create policy "otps: customer or staff can read" on public.booking_otps for select to authenticated
  using (
    (select public.is_staff())
    or exists (select 1 from public.bookings b where b.id = booking_id and b.customer_id = (select auth.uid()))
  );

-- booking timeline
create policy "events: whoever sees the booking can read" on public.booking_events for select to authenticated
  using (exists (select 1 from public.bookings b where b.id = booking_id));

-- chat between the customer and the assigned partner
create policy "chat: booking people and staff can read" on public.chat_messages for select to authenticated
  using (
    (select public.is_staff())
    or exists (
      select 1 from public.bookings b
      where b.id = booking_id and (b.customer_id = (select auth.uid()) or b.partner_id = (select auth.uid()))
    )
  );
create policy "chat: booking people can send" on public.chat_messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.status = 'accepted'
        and (b.customer_id = (select auth.uid()) or b.partner_id = (select auth.uid()))
    )
  );

-- reviews
create policy "reviews: visible ones, own, or staff" on public.reviews for select to authenticated
  using (not hidden or customer_id = (select auth.uid()) or partner_id = (select auth.uid()) or (select public.is_staff()));
create policy "reviews: customer reviews own completed booking" on public.reviews for insert to authenticated
  with check (
    customer_id = (select auth.uid())
    and hidden = false
    and exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.customer_id = (select auth.uid()) and b.status = 'completed'
        and b.partner_id is not distinct from reviews.partner_id and b.service_id = reviews.service_id
    )
  );
create policy "reviews: staff can update" on public.reviews for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- complaints
create policy "tickets: own or staff can read" on public.tickets for select to authenticated
  using (customer_id = (select auth.uid()) or (select public.is_staff()));
create policy "tickets: customer can open" on public.tickets for insert to authenticated
  with check (customer_id = (select auth.uid()) and status = 'open');
create policy "tickets: staff can update" on public.tickets for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "ticket messages: staff, or customer sees non-notes" on public.ticket_messages for select to authenticated
  using (
    (select public.is_staff())
    or (kind <> 'note' and exists (select 1 from public.tickets t where t.id = ticket_id and t.customer_id = (select auth.uid())))
  );
create policy "ticket messages: staff or customer can write" on public.ticket_messages for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and (
      (select public.is_staff())
      or (kind = 'customer' and exists (select 1 from public.tickets t where t.id = ticket_id and t.customer_id = (select auth.uid())))
    )
  );

-- partner fee bills (partners mark "paid" through a server function on day 4)
create policy "fee bills: own or staff can read" on public.fee_bills for select to authenticated
  using (partner_id = (select auth.uid()) or (select public.is_staff()));
create policy "fee bills: staff manage" on public.fee_bills for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- coupons
create policy "coupons: signed-in users read active" on public.coupons for select to authenticated
  using (active or (select public.is_staff()));
create policy "coupons: staff manage" on public.coupons for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- push tokens
create policy "push tokens: own" on public.push_tokens for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- broadcasts
create policy "broadcasts: staff" on public.broadcasts for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- =====================================================================
-- Live updates (Realtime respects the RLS rules above)
-- =====================================================================
alter publication supabase_realtime add table
  public.bookings,
  public.booking_events,
  public.chat_messages,
  public.number_checks,
  public.partners,
  public.tickets,
  public.ticket_messages;
