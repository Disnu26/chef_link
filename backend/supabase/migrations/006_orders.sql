-- Migration 006: Orders + order items (realtime enabled)
create type order_status as enum (
  'pending',
  'accepted',
  'cooking',
  'ready',
  'completed',
  'cancelled'
);
create type delivery_type as enum ('pickup', 'delivery');
create type payment_status as enum ('pending', 'paid', 'refunded');

create table public.orders (
  id                  uuid default gen_random_uuid() primary key,
  customer_id         uuid references public.profiles(id),
  chef_id             uuid references public.chef_profiles(id),
  status              order_status default 'pending',
  delivery_type       delivery_type not null,
  scheduled_for       timestamptz not null,
  special_note        text,
  delivery_address    text,
  total_amount        int not null,
  platform_fee        int not null,
  chef_payout         int not null,
  payment_status      payment_status default 'pending',
  razorpay_order_id   text,
  razorpay_payment_id text,
  accepted_at         timestamptz,
  cooking_started_at  timestamptz,
  ready_at            timestamptz,
  completed_at        timestamptz,
  cancelled_at        timestamptz,
  cancelled_by        text,
  cancel_reason       text,
  created_at          timestamptz default now()
);

create table public.order_items (
  id         uuid default gen_random_uuid() primary key,
  order_id   uuid references public.orders(id) on delete cascade,
  dish_id    uuid references public.dishes(id),
  dish_name  text not null,
  quantity   int not null default 1,
  unit_price int not null
);

-- Enable realtime for order status updates
alter publication supabase_realtime add table public.orders;

alter table public.orders enable row level security;
create policy "Customers see own orders" on public.orders
  for select using (auth.uid() = customer_id);
create policy "Chefs see their orders" on public.orders
  for select using (
    auth.uid() = (select user_id from public.chef_profiles where id = chef_id)
  );
create policy "Customers create orders" on public.orders
  for insert with check (auth.uid() = customer_id);
create policy "Status updates by participants" on public.orders
  for update using (
    auth.uid() = customer_id or
    auth.uid() = (select user_id from public.chef_profiles where id = chef_id)
  );

alter table public.order_items enable row level security;
create policy "Participants can read order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.customer_id = auth.uid() or
             auth.uid() = (select user_id from public.chef_profiles where id = o.chef_id))
    )
  );
create policy "Customers insert order items" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.customer_id = auth.uid()
    )
  );
