import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, NativeModules } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// react-native-maps requires a custom dev build — not available in Expo Go
const hasMaps = !!NativeModules.RNMapsAirMap || !!NativeModules.GoogleMapsView;
let MapView: any = null;
let Marker: any = null;
let Circle: any = null;
if (hasMaps) {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  Circle = Maps.Circle;
}
import { useOrder } from '@/hooks/useOrders';
import { useOrderTracking, haversineKm, regionFor } from '@/hooks/useTracking';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

const STATUS_MSG: Record<string, string> = {
  accepted: 'Chef confirmed your order',
  cooking:  'Chef is cooking your meal',
  ready:    'Meal is ready — chef heading your way',
};

export default function TrackOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const mapRef = useRef<any>(null);
  const { data: order } = useOrder(id ?? null);
  const tracking = useOrderTracking(id ?? null);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);

  const chefLat = tracking?.lat;
  const chefLng = tracking?.lng;
  const destLat = order?.delivery_lat;
  const destLng = order?.delivery_lng;

  // Fit map to show both markers whenever chef location updates
  useEffect(() => {
    if (!chefLat || !chefLng) return;
    const points = [{ lat: chefLat, lng: chefLng }];
    if (destLat && destLng) points.push({ lat: destLat, lng: destLng });
    const region = regionFor(points, 2);
    mapRef.current?.animateToRegion(region, 600);
  }, [chefLat, chefLng]);

  useEffect(() => {
    if (tracking?.updated_at) {
      setLastUpdate(new Date(tracking.updated_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    }
  }, [tracking?.updated_at]);

  const distance =
    chefLat && chefLng && destLat && destLng
      ? haversineKm(chefLat, chefLng, destLat, destLng).toFixed(1)
      : null;

  const initialRegion = chefLat && chefLng
    ? regionFor([{ lat: chefLat, lng: chefLng }, ...(destLat && destLng ? [{ lat: destLat, lng: destLng }] : [])], 2)
    : destLat && destLng
      ? { latitude: destLat, longitude: destLng, latitudeDelta: 0.05, longitudeDelta: 0.05 }
      : { latitude: 13.0827, longitude: 80.2707, latitudeDelta: 0.1, longitudeDelta: 0.1 };

  const statusMsg = order?.status ? (STATUS_MSG[order.status] ?? 'Order in progress') : 'Loading…';
  const isSharing = tracking?.is_sharing ?? false;

  if (!hasMaps) {
    return (
      <SafeAreaView style={s.fallbackSafe}>
        <TouchableOpacity style={s.fallbackBack} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={colors.charcoal} />
        </TouchableOpacity>
        <View style={s.fallbackBody}>
          <Ionicons name="map-outline" size={48} color={colors.textMuted} />
          <Text style={s.fallbackTitle}>Live map unavailable</Text>
          <Text style={s.fallbackSub}>Live tracking requires a development build.{'\n'}Run <Text style={s.fallbackCode}>expo run:ios</Text> or <Text style={s.fallbackCode}>expo run:android</Text>.</Text>
          <View style={[s.panel, { position: 'relative', marginTop: 24, borderRadius: radius.xl }]}>
            <View style={s.panelRow}>
              <View style={[s.dot, { backgroundColor: isSharing ? colors.forest : colors.amber }]} />
              <Text style={s.statusText}>{statusMsg}</Text>
            </View>
            {order?.chef_name && <Text style={s.chefName}>{order.chef_name}</Text>}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={s.root}>
      {/* Map — full screen */}
      <MapView ref={mapRef} style={s.map} initialRegion={initialRegion} showsUserLocation>
        {/* Chef location */}
        {chefLat && chefLng && (
          <>
            <Circle
              center={{ latitude: chefLat, longitude: chefLng }}
              radius={80}
              fillColor={colors.saffron + '33'}
              strokeColor={colors.saffron + '88'}
            />
            <Marker
              coordinate={{ latitude: chefLat, longitude: chefLng }}
              title="Chef"
              anchor={{ x: 0.5, y: 0.5 }}
              pinColor={colors.saffron}
            />
          </>
        )}

        {/* Delivery destination */}
        {destLat && destLng && (
          <Marker
            coordinate={{ latitude: destLat, longitude: destLng }}
            title="Delivery address"
            pinColor={colors.forest}
          />
        )}
      </MapView>

      {/* Back button overlay */}
      <SafeAreaView style={s.overlay} pointerEvents="box-none">
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={colors.charcoal} />
        </TouchableOpacity>
      </SafeAreaView>

      {/* Status panel */}
      <View style={s.panel}>
        <View style={s.panelRow}>
          <View style={[s.dot, { backgroundColor: isSharing ? colors.forest : colors.amber }]} />
          <Text style={s.statusText}>{statusMsg}</Text>
        </View>

        {!isSharing && (
          <Text style={s.subText}>Waiting for chef to share location…</Text>
        )}

        {isSharing && chefLat && chefLng && (
          <View style={s.metaRow}>
            {distance && (
              <View style={s.metaChip}>
                <Ionicons name="navigate-outline" size={13} color={colors.textSecondary} />
                <Text style={s.metaText}>{distance} km away</Text>
              </View>
            )}
            {lastUpdate && (
              <View style={s.metaChip}>
                <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
                <Text style={s.metaText}>Updated {lastUpdate}</Text>
              </View>
            )}
          </View>
        )}

        {order?.chef_name && (
          <Text style={s.chefName}>{order.chef_name}</Text>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  map: { ...StyleSheet.absoluteFillObject },
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
  },
  backBtn: {
    margin: spacing.xl,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.cardBg,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  panel: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: colors.cardBg,
    borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: -2 },
    elevation: 8,
    gap: spacing.sm,
  },
  panelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  statusText: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingSm.fontSize, color: colors.charcoal, flex: 1 },
  subText: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  metaRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.inputBg, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full },
  metaText: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  chefName: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textMuted },
  fallbackSafe: { flex: 1, backgroundColor: colors.cream },
  fallbackBack: {
    margin: spacing.xl, width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.cardBg, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  fallbackBody: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl, gap: spacing.sm },
  fallbackTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal, marginTop: spacing.md },
  fallbackSub: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  fallbackCode: { fontFamily: 'Inter-Medium', color: colors.saffron },
});
