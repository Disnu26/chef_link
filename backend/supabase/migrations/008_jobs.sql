-- Migration 008: Restaurant profiles, jobs, and applications
create type employment_type as enum ('full_time', 'part_time', 'contract', 'freelance', 'menu_collab');
create type application_status as enum ('saved', 'applied', 'reviewing', 'shortlisted', 'rejected');

create table public.restaurant_profiles (
  id             uuid default gen_random_uuid() primary key,
  user_id        uuid references public.profiles(id),
  business_name  text not null,
  cuisine_types  text[] default '{}',
  city           text default 'Chennai',
  description    text,
  logo_url       text,
  is_premium     boolean default false,
  created_at     timestamptz default now()
);

create table public.jobs (
  id               uuid default gen_random_uuid() primary key,
  restaurant_id    uuid references public.restaurant_profiles(id),
  restaurant_name  text not null,
  restaurant_logo  text,
  city             text not null,
  distance_km      numeric,
  title            text not null,
  employment_type  employment_type not null,
  cuisine_required text[] default '{}',
  experience_years int default 0,
  salary_min       int,
  salary_max       int,
  description      text,
  shift_hours      text,
  is_active        boolean default true,
  closes_at        date,
  applicant_count  int default 0,
  created_at       timestamptz default now()
);

create table public.job_applications (
  id         uuid default gen_random_uuid() primary key,
  job_id     uuid references public.jobs(id),
  chef_id    uuid references public.chef_profiles(id),
  status     application_status default 'applied',
  applied_at timestamptz default now(),
  unique(job_id, chef_id)
);

-- Increment applicant_count on new application
create or replace function increment_job_applicant_count()
returns trigger as $$
begin
  update public.jobs set applicant_count = applicant_count + 1 where id = NEW.job_id;
  return NEW;
end;
$$ language plpgsql;

create trigger on_job_application_insert
  after insert on public.job_applications
  for each row execute function increment_job_applicant_count();

alter table public.jobs enable row level security;
create policy "Anyone can read active jobs" on public.jobs for select using (is_active = true);

alter table public.job_applications enable row level security;
create policy "Chefs see own applications" on public.job_applications
  for select using (
    auth.uid() = (select user_id from public.chef_profiles where id = chef_id)
  );
create policy "Chefs create applications" on public.job_applications
  for insert with check (
    auth.uid() = (select user_id from public.chef_profiles where id = chef_id)
  );
