import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { supabase } from '@/lib/supabase';
import type { OrderTracking } from '@/types/database';

// ─── Chef: broadcast location while cooking / ready ──────────────────────────

export function useShareLocation(
  orderId: string | null,
  chefProfileId: string | null,
  enabled: boolean,
) {
  useEffect(() => {
    if (!enabled || !orderId || !chefProfileId) return;
    let sub: Location.LocationSubscription | null = null;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, timeInterval: 15000, distanceInterval: 20 },
        async (pos) => {
          await (supabase.from('order_tracking') as any).upsert(
            {
              order_id: orderId,
              chef_id: chefProfileId,
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              is_sharing: true,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'order_id' },
          );
        },
      );
    })();

    return () => {
      sub?.remove();
      // Mark sharing stopped
      (supabase.from('order_tracking') as any)
        .update({ is_sharing: false })
        .eq('order_id', orderId);
    };
  }, [enabled, orderId, chefProfileId]);
}

// ─── Customer: subscribe to chef's live location ─────────────────────────────

export function useOrderTracking(orderId: string | null) {
  const [tracking, setTracking] = useState<OrderTracking | null>(null);

  useEffect(() => {
    if (!orderId) return;

    // Initial fetch
    (async () => {
      const { data } = await (supabase.from('order_tracking') as any)
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle();
      if (data) setTracking(data as OrderTracking);
    })();

    // Real-time subscription
    const channel = supabase
      .channel(`tracking-${orderId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'order_tracking', filter: `order_id=eq.${orderId}` },
        (payload: any) => {
          if (payload.new?.lat) setTracking(payload.new as OrderTracking);
        },
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [orderId]);

  return tracking;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLng = (lng2 - lng1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function regionFor(
  points: { lat: number; lng: number }[],
  paddingFactor = 1.5,
) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const centerLat = (minLat + maxLat) / 2;
  const centerLng = (minLng + maxLng) / 2;
  const latDelta = Math.max(maxLat - minLat, 0.01) * paddingFactor;
  const lngDelta = Math.max(maxLng - minLng, 0.01) * paddingFactor;
  return { latitude: centerLat, longitude: centerLng, latitudeDelta: latDelta, longitudeDelta: lngDelta };
}
