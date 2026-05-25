-- Migration 007: Reviews (verified only — one per completed order)
create table public.reviews (
  id          uuid default gen_random_uuid() primary key,
  order_id    uuid references public.orders(id) unique,
  chef_id     uuid references public.chef_profiles(id),
  customer_id uuid references public.profiles(id),
  rating      int not null check (rating between 1 and 5),
  tags        text[] default '{}',
  comment     text,
  photo_url   text,
  created_at  timestamptz default now()
);

-- Auto-update chef average rating after every new review
create or replace function update_chef_rating()
returns trigger as $$
begin
  update public.chef_profiles
  set
    average_rating = (
      select round(avg(rating)::numeric, 2)
      from public.reviews
      where chef_id = NEW.chef_id
    ),
    total_reviews = (
      select count(*) from public.reviews where chef_id = NEW.chef_id
    )
  where id = NEW.chef_id;
  return NEW;
end;
$$ language plpgsql;

create trigger on_review_insert
  after insert on public.reviews
  for each row execute function update_chef_rating();

-- Auto-increment dish order_count
create or replace function increment_dish_order_count()
returns trigger as $$
begin
  update public.dishes
  set order_count = order_count + 1
  where id = NEW.dish_id;
  return NEW;
end;
$$ language plpgsql;

create trigger on_order_item_insert
  after insert on public.order_items
  for each row execute function increment_dish_order_count();

-- Auto-increment chef total_orders on completion
create or replace function update_chef_order_count()
returns trigger as $$
begin
  if NEW.status = 'completed' and OLD.status != 'completed' then
    update public.chef_profiles
    set total_orders = total_orders + 1
    where id = NEW.chef_id;
  end if;
  return NEW;
end;
$$ language plpgsql;

create trigger on_order_completed
  after update on public.orders
  for each row execute function update_chef_order_count();

alter table public.reviews enable row level security;
create policy "Anyone can read reviews" on public.reviews for select using (true);
create policy "Customers review own completed orders" on public.reviews
  for insert with check (
    auth.uid() = customer_id and
    exists (
      select 1 from public.orders
      where id = order_id
        and customer_id = auth.uid()
        and status = 'completed'
    )
  );
