-- Migration 005: ChefReels
create table public.reels (
  id             uuid default gen_random_uuid() primary key,
  chef_id        uuid references public.chef_profiles(id) on delete cascade,
  dish_id        uuid references public.dishes(id) on delete set null,
  video_url      text not null,
  thumbnail_url  text,
  caption        text,
  view_count     int default 0,
  share_count    int default 0,
  save_count     int default 0,
  order_count    int default 0,
  profile_visits int default 0,
  is_active      boolean default true,
  created_at     timestamptz default now()
);

create index reels_chef_idx on public.reels(chef_id);
create index reels_active_idx on public.reels(is_active, created_at desc);

alter table public.reels enable row level security;
create policy "Anyone can read active reels" on public.reels for select using (is_active = true);
create policy "Chefs manage own reels" on public.reels
  for all using (
    auth.uid() = (select user_id from public.chef_profiles where id = chef_id)
  );
