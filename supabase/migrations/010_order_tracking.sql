-- Delivery coordinates on orders (needed for tracking destination)
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS delivery_lat  DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS delivery_lng  DOUBLE PRECISION;

-- Live-location table (one row per active order, upserted by chef)
CREATE TABLE IF NOT EXISTS order_tracking (
  order_id   UUID PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
  chef_id    UUID    NOT NULL,
  lat        DOUBLE PRECISION NOT NULL,
  lng        DOUBLE PRECISION NOT NULL,
  is_sharing BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE order_tracking ENABLE ROW LEVEL SECURITY;

-- Chef manages their own tracking entry
CREATE POLICY "chef_manage_tracking" ON order_tracking
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM chef_profiles
      WHERE chef_profiles.id    = order_tracking.chef_id
        AND chef_profiles.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM chef_profiles
      WHERE chef_profiles.id    = order_tracking.chef_id
        AND chef_profiles.user_id = auth.uid()
    )
  );

-- Customer reads tracking for their own orders
CREATE POLICY "customer_read_tracking" ON order_tracking
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id         = order_tracking.order_id
        AND orders.customer_id = auth.uid()
    )
  );

-- Push this table into Supabase Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE order_tracking;
