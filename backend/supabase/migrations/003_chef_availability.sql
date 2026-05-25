-- Migration 003: Chef weekly availability schedule
create table public.chef_availability (
  id            uuid default gen_random_uuid() primary key,
  chef_id       uuid references public.chef_profiles(id) on delete cascade,
  day_of_week   int not null check (day_of_week between 0 and 6), -- 0=Sunday
  is_active     boolean default true,
  slot_morning  boolean default true,
  slot_evening  boolean default true,
  morning_start time default '08:00',
  morning_end   time default '12:00',
  evening_start time default '17:00',
  evening_end   time default '20:00',
  unique (chef_id, day_of_week)
);

alter table public.chef_availability enable row level security;
create policy "Anyone can read availability" on public.chef_availability for select using (true);
create policy "Chefs manage own availability" on public.chef_availability
  for all using (
    auth.uid() = (select user_id from public.chef_profiles where id = chef_id)
  );
