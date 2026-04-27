create extension if not exists "uuid-ossp";

create table if not exists public.plants (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  local_name text not null default '',
  scientific_name text not null,
  description text not null,
  latitude double precision not null,
  longitude double precision not null,
  images text[] not null default '{}',
  tags text[] not null default '{}',
  visit_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.plants
add column if not exists local_name text not null default '';

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'admin' check (role in ('super_admin', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  id text primary key,
  default_map_latitude double precision not null default 12.9716,
  default_map_longitude double precision not null default 77.5946,
  default_map_zoom integer not null default 14 check (default_map_zoom between 1 and 18),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.public_highlights (
  id text primary key,
  plant_id uuid references public.plants (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'admin')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_plants_updated_at on public.plants;
create trigger set_plants_updated_at
before update on public.plants
for each row execute procedure public.set_updated_at();

drop trigger if exists set_app_settings_updated_at on public.app_settings;
create trigger set_app_settings_updated_at
before update on public.app_settings
for each row execute procedure public.set_updated_at();

drop trigger if exists set_public_highlights_updated_at on public.public_highlights;
create trigger set_public_highlights_updated_at
before update on public.public_highlights
for each row execute procedure public.set_updated_at();

create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.get_my_role() in ('admin', 'super_admin'), false);
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.get_my_role() = 'super_admin', false);
$$;

create or replace function public.increment_plant_visit(plant_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.plants
  set visit_count = visit_count + 1,
      updated_at = now()
  where id = plant_id;
end;
$$;

grant execute on function public.increment_plant_visit(uuid) to anon, authenticated;

alter table public.plants enable row level security;
alter table public.profiles enable row level security;
alter table public.app_settings enable row level security;
alter table public.public_highlights enable row level security;

drop policy if exists "Public can read plants" on public.plants;
create policy "Public can read plants"
on public.plants
for select
to anon, authenticated
using (true);

drop policy if exists "Admins can insert plants" on public.plants;
create policy "Admins can insert plants"
on public.plants
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update plants" on public.plants;
create policy "Admins can update plants"
on public.plants
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Super admins can delete plants" on public.plants;
create policy "Super admins can delete plants"
on public.plants
for delete
to authenticated
using (public.is_super_admin());

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id or public.is_super_admin());

drop policy if exists "Super admins can update profiles" on public.profiles;
create policy "Super admins can update profiles"
on public.profiles
for update
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

drop policy if exists "Profiles are created by trigger only" on public.profiles;
create policy "Profiles are created by trigger only"
on public.profiles
for insert
to authenticated
with check (false);

drop policy if exists "Public can read app settings" on public.app_settings;
create policy "Public can read app settings"
on public.app_settings
for select
to anon, authenticated
using (true);

drop policy if exists "Super admins can insert app settings" on public.app_settings;
create policy "Super admins can insert app settings"
on public.app_settings
for insert
to authenticated
with check (public.is_super_admin());

drop policy if exists "Super admins can update app settings" on public.app_settings;
create policy "Super admins can update app settings"
on public.app_settings
for update
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

insert into public.app_settings (id)
values ('default')
on conflict (id) do nothing;

drop policy if exists "Public can read public highlights" on public.public_highlights;
create policy "Public can read public highlights"
on public.public_highlights
for select
to anon, authenticated
using (true);

drop policy if exists "Admins can insert public highlights" on public.public_highlights;
create policy "Admins can insert public highlights"
on public.public_highlights
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update public highlights" on public.public_highlights;
create policy "Admins can update public highlights"
on public.public_highlights
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into public.public_highlights (id)
values ('plant_of_week')
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('plant-images', 'plant-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can read plant images" on storage.objects;
create policy "Public can read plant images"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'plant-images');

drop policy if exists "Admins can upload plant images" on storage.objects;
create policy "Admins can upload plant images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'plant-images'
  and public.is_admin()
);

drop policy if exists "Admins can update plant images" on storage.objects;
create policy "Admins can update plant images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'plant-images'
  and public.is_admin()
)
with check (
  bucket_id = 'plant-images'
  and public.is_admin()
);

drop policy if exists "Super admins can delete plant images" on storage.objects;
create policy "Super admins can delete plant images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'plant-images'
  and public.is_super_admin()
);
