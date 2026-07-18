-- CampusBuzz initial schema
-- Run in Supabase SQL Editor or via CLI migrations

create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type public.user_role as enum ('student', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.event_status as enum ('draft', 'published', 'cancelled', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.registration_status as enum ('registered', 'cancelled', 'attended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.announcement_priority as enum ('low', 'normal', 'high');
exception when duplicate_object then null; end $$;

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role public.user_role not null default 'student',
  avatar_url text,
  phone text,
  department text,
  year text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  venue text not null,
  organizer text not null,
  banner_url text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  registration_deadline timestamptz not null,
  capacity integer not null check (capacity > 0),
  seats_taken integer not null default 0 check (seats_taken >= 0),
  status public.event_status not null default 'draft',
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_ends_after_starts check (ends_at > starts_at),
  constraint events_seats_lte_capacity check (seats_taken <= capacity)
);

-- Registrations
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status public.registration_status not null default 'registered',
  qr_code text not null,
  registered_at timestamptz not null default now(),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, user_id)
);

-- Announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  priority public.announcement_priority not null default 'normal',
  is_published boolean not null default false,
  created_by uuid not null references public.profiles (id) on delete restrict,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_events_starts_at on public.events (starts_at);
create index if not exists idx_events_category on public.events (category);
create index if not exists idx_events_status on public.events (status);
create index if not exists idx_events_created_by on public.events (created_by);
create index if not exists idx_registrations_user_id on public.registrations (user_id);
create index if not exists idx_registrations_event_id on public.registrations (event_id);
create index if not exists idx_registrations_status on public.registrations (status);
create index if not exists idx_announcements_published on public.announcements (is_published, published_at desc);
create index if not exists idx_profiles_role on public.profiles (role);

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_events_updated_at on public.events;
create trigger trg_events_updated_at
before update on public.events
for each row execute function public.set_updated_at();

drop trigger if exists trg_registrations_updated_at on public.registrations;
create trigger trg_registrations_updated_at
before update on public.registrations
for each row execute function public.set_updated_at();

drop trigger if exists trg_announcements_updated_at on public.announcements;
create trigger trg_announcements_updated_at
before update on public.announcements
for each row execute function public.set_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, department, year)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    case
      when coalesce(new.raw_user_meta_data->>'role', 'student') = 'admin'
        then 'admin'::public.user_role
      else 'student'::public.user_role
    end,
    new.raw_user_meta_data->>'department',
    new.raw_user_meta_data->>'year'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Seat counter sync
create or replace function public.sync_event_seats()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' and new.status = 'registered' then
    update public.events
    set seats_taken = seats_taken + 1
    where id = new.event_id;
  elsif tg_op = 'UPDATE' then
    if old.status = 'registered' and new.status = 'cancelled' then
      update public.events
      set seats_taken = greatest(seats_taken - 1, 0)
      where id = new.event_id;
    elsif old.status = 'cancelled' and new.status = 'registered' then
      update public.events
      set seats_taken = seats_taken + 1
      where id = new.event_id;
    end if;
  elsif tg_op = 'DELETE' and old.status = 'registered' then
    update public.events
    set seats_taken = greatest(seats_taken - 1, 0)
    where id = old.event_id;
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_sync_event_seats on public.registrations;
create trigger trg_sync_event_seats
after insert or update or delete on public.registrations
for each row execute function public.sync_event_seats();

-- Atomic registration RPC
create or replace function public.register_for_event(p_event_id uuid)
returns public.registrations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_event public.events;
  v_existing public.registrations;
  v_result public.registrations;
  v_qr text;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_event from public.events where id = p_event_id for update;
  if not found then
    raise exception 'Event not found';
  end if;

  if v_event.status <> 'published' then
    raise exception 'Event is not open for registration';
  end if;

  if now() > v_event.registration_deadline then
    raise exception 'Registration deadline has passed';
  end if;

  if v_event.seats_taken >= v_event.capacity then
    raise exception 'Event is full';
  end if;

  select * into v_existing
  from public.registrations
  where event_id = p_event_id and user_id = v_user_id;

  if found then
    if v_existing.status = 'registered' then
      raise exception 'Already registered';
    end if;

    update public.registrations
    set status = 'registered',
        cancelled_at = null,
        registered_at = now(),
        qr_code = coalesce(v_existing.qr_code, 'CB-' || replace(gen_random_uuid()::text, '-', ''))
    where id = v_existing.id
    returning * into v_result;

    return v_result;
  end if;

  v_qr := 'CB-' || replace(gen_random_uuid()::text, '-', '');

  insert into public.registrations (event_id, user_id, status, qr_code)
  values (p_event_id, v_user_id, 'registered', v_qr)
  returning * into v_result;

  return v_result;
end;
$$;

create or replace function public.cancel_registration(p_event_id uuid)
returns public.registrations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_result public.registrations;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  update public.registrations
  set status = 'cancelled', cancelled_at = now()
  where event_id = p_event_id
    and user_id = v_user_id
    and status = 'registered'
  returning * into v_result;

  if not found then
    raise exception 'Active registration not found';
  end if;

  return v_result;
end;
$$;

-- Helper: is_admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.announcements enable row level security;

-- Profiles policies
drop policy if exists "Profiles are viewable by authenticated users" on public.profiles;
create policy "Profiles are viewable by authenticated users"
on public.profiles for select
to authenticated
using (true);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

drop policy if exists "Admins can update any profile" on public.profiles;
create policy "Admins can update any profile"
on public.profiles for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Events policies
drop policy if exists "Published events are readable" on public.events;
create policy "Published events are readable"
on public.events for select
to authenticated
using (status = 'published' or public.is_admin() or created_by = auth.uid());

drop policy if exists "Admins can insert events" on public.events;
create policy "Admins can insert events"
on public.events for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update events" on public.events;
create policy "Admins can update events"
on public.events for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete events" on public.events;
create policy "Admins can delete events"
on public.events for delete
to authenticated
using (public.is_admin());

-- Registrations policies
drop policy if exists "Users can view own registrations" on public.registrations;
create policy "Users can view own registrations"
on public.registrations for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Users insert via service only" on public.registrations;
create policy "Users insert via service only"
on public.registrations for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own registrations" on public.registrations;
create policy "Users can update own registrations"
on public.registrations for update
to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

-- Announcements policies
drop policy if exists "Published announcements readable" on public.announcements;
create policy "Published announcements readable"
on public.announcements for select
to authenticated
using (is_published = true or public.is_admin());

drop policy if exists "Admins manage announcements insert" on public.announcements;
create policy "Admins manage announcements insert"
on public.announcements for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins manage announcements update" on public.announcements;
create policy "Admins manage announcements update"
on public.announcements for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins manage announcements delete" on public.announcements;
create policy "Admins manage announcements delete"
on public.announcements for delete
to authenticated
using (public.is_admin());

-- Storage buckets
insert into storage.buckets (id, name, public)
values ('event-banners', 'event-banners', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "Public read event banners" on storage.objects;
create policy "Public read event banners"
on storage.objects for select
using (bucket_id = 'event-banners');

drop policy if exists "Admins upload event banners" on storage.objects;
create policy "Admins upload event banners"
on storage.objects for insert
to authenticated
with check (bucket_id = 'event-banners' and public.is_admin());

drop policy if exists "Admins update event banners" on storage.objects;
create policy "Admins update event banners"
on storage.objects for update
to authenticated
using (bucket_id = 'event-banners' and public.is_admin());

drop policy if exists "Admins delete event banners" on storage.objects;
create policy "Admins delete event banners"
on storage.objects for delete
to authenticated
using (bucket_id = 'event-banners' and public.is_admin());

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars"
on storage.objects for select
using (bucket_id = 'avatars');

drop policy if exists "Users upload own avatar" on storage.objects;
create policy "Users upload own avatar"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users update own avatar" on storage.objects;
create policy "Users update own avatar"
on storage.objects for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users delete own avatar" on storage.objects;
create policy "Users delete own avatar"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Promote first admin (run manually after creating an account):
-- update public.profiles set role = 'admin' where email = 'admin@college.edu';

grant usage on schema public to anon, authenticated;
grant execute on function public.register_for_event(uuid) to authenticated;
grant execute on function public.cancel_registration(uuid) to authenticated;
grant execute on function public.is_admin() to authenticated;
