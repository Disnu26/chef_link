-- Migration 002: Chef profiles
create type badge_level as enum ('none', 'fssai', 'institute', 'masterchef', 'celebrity');
create type availability_type as enum ('catering_only', 'part_time', 'full_time');

create table public.chef_profiles (
  id                  uuid default gen_random_uuid() primary key,
  user_id             uuid references public.profiles(id) on delete cascade unique,
  bio                 text,
  specializations     text[] default '{}',
  skills              text[] default '{}',
  experience_years    int default 0,
  badge_level         badge_level default 'none',
  fssai_number        text,
  fssai_verified      boolean default false,
  fssai_expiry        date,
  institute_name      text,
  institute_verified  boolean default false,
  is_premium          boolean default false,
  premium_expires_at  timestamptz,
  average_rating      numeric(3,2) default 0,
  total_reviews       int default 0,
  total_orders        int default 0,
  min_order_amount    int default 500,
  max_slots_per_week  int default 8,
  delivery_radius_km  int default 10,
  bank_account        jsonb,
  razorpay_contact_id text,
  location            geography(Point, 4326),
  location_text       text,
  profile_views       int default 0,
  availability        availability_type default 'catering_only',
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

create index chef_profiles_location_idx on public.chef_profiles using gist(location);

alter table public.chef_profiles enable row level security;
create policy "Anyone can read chef profiles"  on public.chef_profiles for select using (true);
create policy "Chefs can update own profile"   on public.chef_profiles for update using (auth.uid() = user_id);
create policy "Chefs can insert own profile"   on public.chef_profiles for insert with check (auth.uid() = user_id);

-- PostGIS RPC: find chefs within radius sorted by distance
create or replace function get_nearby_chefs(
  lat float, lng float, radius_km float, cuisine_filter text default null
)
returns table (
  id uuid, user_id uuid, display_name text, avatar_url text,
  specializations text[], average_rating numeric, total_orders int,
  total_reviews int, badge_level badge_level, is_premium boolean,
  location_text text, distance_km float, is_available_today boolean
) as $$
begin
  return query
  select
    cp.id,
    p.id as user_id,
    p.display_name,
    p.avatar_url,
    cp.specializations,
    cp.average_rating,
    cp.total_orders,
    cp.total_reviews,
    cp.badge_level,
    cp.is_premium,
    cp.location_text,
    round(
      st_distance(cp.location::geography, st_makepoint(lng, lat)::geography) / 1000
    )::float as distance_km,
    exists (
      select 1 from public.chef_availability ca
      where ca.chef_id = cp.id
        and ca.day_of_week = extract(dow from now())::int
        and ca.is_active = true
    ) as is_available_today
  from public.chef_profiles cp
  join public.profiles p on p.id = cp.user_id
  where
    cp.location is not null
    and st_dwithin(
      cp.location::geography,
      st_makepoint(lng, lat)::geography,
      radius_km * 1000
    )
    and (cuisine_filter is null or cuisine_filter = any(cp.specializations))
  order by distance_km asc;
end;
$$ language plpgsql;
