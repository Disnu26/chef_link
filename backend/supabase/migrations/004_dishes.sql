-- Migration 004: Chef dish portfolio
create type diet_type as enum ('veg', 'non_veg', 'vegan', 'jain');
create type spice_level as enum ('mild', 'medium', 'hot');

create table public.dishes (
  id             uuid default gen_random_uuid() primary key,
  chef_id        uuid references public.chef_profiles(id) on delete cascade,
  name           text not null,
  description    text,
  image_url      text not null,
  cloudinary_id  text,
  cuisine_types  text[] not null,
  diet_type      diet_type not null,
  spice_level    spice_level default 'medium',
  price          int not null,
  is_available   boolean default true,
  order_count    int default 0,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

alter table public.dishes enable row level security;
create policy "Anyone can read available dishes" on public.dishes
  for select using (
    is_available = true or
    auth.uid() = (select user_id from public.chef_profiles where id = chef_id)
  );
create policy "Chefs manage own dishes" on public.dishes
  for all using (
    auth.uid() = (select user_id from public.chef_profiles where id = chef_id)
  );
