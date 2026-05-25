-- Migration 001: Users and roles
create extension if not exists "uuid-ossp";
create extension if not exists "postgis";

create type user_role as enum ('customer', 'chef');

create table public.profiles (
  id            uuid references auth.users(id) on delete cascade primary key,
  role          user_role not null,
  display_name  text not null,
  phone         text unique,
  avatar_url    text,
  city          text default 'Chennai',
  language      text default 'en',
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

alter table public.profiles enable row level security;
create policy "Users can read all profiles"   on public.profiles for select using (true);
create policy "Users can update own profile"  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"  on public.profiles for insert with check (auth.uid() = id);
