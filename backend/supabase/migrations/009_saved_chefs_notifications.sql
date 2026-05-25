-- Migration 009: Customer saved chefs + push notification tokens
create table public.saved_chefs (
  id          uuid default gen_random_uuid() primary key,
  customer_id uuid references public.profiles(id),
  chef_id     uuid references public.chef_profiles(id),
  created_at  timestamptz default now(),
  unique(customer_id, chef_id)
);

create table public.push_tokens (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references public.profiles(id) on delete cascade,
  token      text not null,
  platform   text,
  created_at timestamptz default now(),
  unique(user_id, token)
);

alter table public.saved_chefs enable row level security;
create policy "Customers manage own saved chefs" on public.saved_chefs
  for all using (auth.uid() = customer_id);

alter table public.push_tokens enable row level security;
create policy "Users manage own push tokens" on public.push_tokens
  for all using (auth.uid() = user_id);
