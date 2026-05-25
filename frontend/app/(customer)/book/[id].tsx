import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, NativeModules,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

// react-native-maps requires a custom dev build — not available in Expo Go
const hasMaps = !!NativeModules.RNMapsAirMap || !!NativeModules.GoogleMapsView;
let MapView: any = null;
let Marker: any = null;
if (hasMaps) {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
}
import { useAuthStore } from '@/store/authStore';
import { ListRowSkeleton } from '@/components/ui/SkeletonLoader';
import { useChefDishes } from '@/hooks/useDishes';
import { usePlaceOrder } from '@/hooks/useOrders';
import { usePayOrder } from '@/hooks/usePayment';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { Dish } from '@/types/database';

function generateSlots() {
  const slots: { iso: string; dayLabel: string; timeLabel: string }[] = [];
  const slotDefs = [
    { label: 'Morning', hour: 9, display: '9:00 AM' },
    { label: 'Afternoon', hour: 13, display: '1:00 PM' },
    { label: 'Evening', hour: 18, display: '6:00 PM' },
  ];
  const dayNames = ['Today', 'Tomorrow', 'Day After'];
  const now = new Date();

  for (let d = 0; d < 3; d++) {
    for (const def of slotDefs) {
      const dt = new Date(now);
      dt.setDate(dt.getDate() + d);
      dt.setHours(def.hour, 0, 0, 0);
      if (dt <= now) continue;
      const dateStr = dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      slots.push({ iso: dt.toISOString(), dayLabel: `${dayNames[d]}, ${dateStr}`, timeLabel: def.display });
    }
  }
  return slots;
}

export default function BookScreen() {
  const { id: chefProfileId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: dishes, isLoading } = useChefDishes(chefProfileId ?? null);
  const { mutateAsync: placeOrder, isPending } = usePlaceOrder();
  const { mutateAsync: payOrder, isPending: isPaying } = usePayOrder();

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [deliveryType, setDeliveryType] = useState<'pickup' | 'delivery'>('pickup');
  const [slot, setSlot] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [deliveryLat, setDeliveryLat] = useState<number | null>(null);
  const [deliveryLng, setDeliveryLng] = useState<number | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [mapRegion, setMapRegion] = useState({
    latitude: 13.0827, longitude: 80.2707, latitudeDelta: 0.05, longitudeDelta: 0.05,
  });

  // Centre map on customer's current location when delivery is selected
  useEffect(() => {
    if (deliveryType !== 'delivery') return;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const pos = await Location.getCurrentPositionAsync({});
      setMapRegion({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      });
    })();
  }, [deliveryType]);

  const slots = generateSlots();
  const availableDishes = dishes?.filter((d) => d.is_available) ?? [];
  const cartItems = availableDishes.filter((d) => (quantities[d.id] ?? 0) > 0);
  const totalAmount = cartItems.reduce((s, d) => s + d.price * (quantities[d.id] ?? 0), 0);
  const platformFee = Math.round(totalAmount * 0.1);
  const chefPayout = totalAmount - platformFee;

  const setQty = (dishId: string, delta: number) =>
    setQuantities((prev) => {
      const next = (prev[dishId] ?? 0) + delta;
      if (next <= 0) {
        const { [dishId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [dishId]: Math.min(next, 10) };
    });

  const handlePlaceOrder = async () => {
    if (!user?.id || !chefProfileId || !slot) return;
    let orderId: string | null = null;
    try {
      const order = await placeOrder({
        customerId: user.id,
        chefProfileId,
        deliveryType,
        scheduledFor: slot,
        specialNote: note.trim() || undefined,
        deliveryAddress: deliveryAddress.trim() || undefined,
        deliveryLat,
        deliveryLng,
        items: cartItems.map((d) => ({
          dishId: d.id,
          dishName: d.name,
          quantity: quantities[d.id] ?? 1,
          unitPrice: d.price,
        })),
      });
      orderId = order.id;

      try {
        await payOrder({
          orderId: order.id,
          amount: totalAmount,
          customerId: user.id,
          customerPhone: undefined,
          customerName: undefined,
        });
      } catch (payErr: unknown) {
        const rzpErr = payErr as { code?: number };
        if (rzpErr.code !== 0) {
          Alert.alert(
            'Payment incomplete',
            'Your order was placed but payment failed. You can retry from Order Details.',
          );
        }
      }

      router.replace(`/(customer)/orders/${order.id}`);
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Order failed. Try again.');
    }
  };

  const canOrder = cartItems.length > 0 && slot !== null;
  const isSubmitting = isPending || isPaying;

  if (isLoading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.skeletonWrap}>
          <ListRowSkeleton /><ListRowSkeleton /><ListRowSkeleton />
          <ListRowSkeleton /><ListRowSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={s.backBtn}
          >
            <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Book a Meal</Text>
          <View style={{ width: 22 }} />
        </View>

        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          {/* Dish selection */}
          <Text style={s.sectionTitle}>Choose Dishes</Text>
          {availableDishes.length === 0 ? (
            <Text style={s.empty}>No dishes available from this chef.</Text>
          ) : (
            availableDishes.map((dish) => <DishRow key={dish.id} dish={dish} qty={quantities[dish.id] ?? 0} onAdd={() => setQty(dish.id, 1)} onRemove={() => setQty(dish.id, -1)} />)
          )}

          {/* Delivery type */}
          <Text style={s.sectionTitle}>How would you like it?</Text>
          <View style={s.toggleRow}>
            {(['pickup', 'delivery'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[s.toggleBtn, deliveryType === t && s.toggleBtnOn]}
                onPress={() => setDeliveryType(t)}
              >
                <Ionicons
                  name={t === 'pickup' ? 'walk-outline' : 'bicycle-outline'}
                  size={16}
                  color={deliveryType === t ? '#fff' : colors.textSecondary}
                />
                <Text style={[s.toggleText, deliveryType === t && s.toggleTextOn]}>
                  {t === 'pickup' ? 'Pickup' : 'Delivery'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Delivery map — only when delivery is selected */}
          {deliveryType === 'delivery' && (
            <>
              <Text style={s.sectionTitle}>Drop-off Location</Text>
              <Text style={s.hint}>
                {hasMaps ? 'Tap the map to pin your delivery address' : 'Enter your delivery address below (map requires a dev build)'}
              </Text>
              {hasMaps && MapView ? (
                <View style={s.mapWrap}>
                  <MapView
                    style={s.map}
                    region={mapRegion}
                    onPress={(e: any) => {
                      const { latitude, longitude } = e.nativeEvent.coordinate;
                      setDeliveryLat(latitude);
                      setDeliveryLng(longitude);
                      setMapRegion((r: any) => ({ ...r, latitude, longitude }));
                      Location.reverseGeocodeAsync({ latitude, longitude })
                        .then((results) => {
                          if (results[0]) {
                            const r = results[0];
                            const parts = [r.name, r.street, r.district, r.city].filter(Boolean);
                            setDeliveryAddress(parts.join(', '));
                          }
                        })
                        .catch(() => {});
                    }}
                  >
                    {deliveryLat !== null && deliveryLng !== null && (
                      <Marker
                        coordinate={{ latitude: deliveryLat, longitude: deliveryLng }}
                        title="Delivery here"
                        pinColor={colors.saffron}
                      />
                    )}
                  </MapView>
                </View>
              ) : null}
              {deliveryAddress ? (
                <View style={s.addressRow}>
                  <Ionicons name="location" size={14} color={colors.saffron} />
                  <Text style={s.addressText}>{deliveryAddress}</Text>
                </View>
              ) : null}
            </>
          )}

          {/* Time slot */}
          <Text style={s.sectionTitle}>When?</Text>
          <View style={s.slotGrid}>
            {slots.map((sl) => (
              <TouchableOpacity
                key={sl.iso}
                style={[s.slotBtn, slot === sl.iso && s.slotBtnOn]}
                onPress={() => setSlot(sl.iso)}
              >
                <Text style={[s.slotDay, slot === sl.iso && s.slotTextOn]}>{sl.dayLabel}</Text>
                <Text style={[s.slotTime, slot === sl.iso && s.slotTextOn]}>{sl.timeLabel}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Note */}
          <Text style={s.sectionTitle}>Special Note</Text>
          <TextInput
            style={[s.input, s.multiline]}
            value={note}
            onChangeText={setNote}
            placeholder="Allergies, spice level, portion size…"
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={3}
          />

          {/* Summary */}
          {cartItems.length > 0 && (
            <View style={s.summary}>
              <Text style={s.summaryTitle}>Order Summary</Text>
              {cartItems.map((d) => (
                <View key={d.id} style={s.summaryRow}>
                  <Text style={s.summaryItem}>{d.name} × {quantities[d.id]}</Text>
                  <Text style={s.summaryAmt}>₹{d.price * (quantities[d.id] ?? 0)}</Text>
                </View>
              ))}
              <View style={s.divider} />
              <View style={s.summaryRow}>
                <Text style={s.summaryItem}>Platform fee (10%)</Text>
                <Text style={s.summaryAmt}>₹{platformFee}</Text>
              </View>
              <View style={s.summaryRow}>
                <Text style={s.summaryTotal}>Total</Text>
                <Text style={s.summaryTotal}>₹{totalAmount}</Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={s.footer}>
          <TouchableOpacity
            style={[s.orderBtn, (!canOrder || isSubmitting) && s.orderBtnDisabled]}
            onPress={handlePlaceOrder}
            disabled={!canOrder || isSubmitting}
          >
            {isSubmitting
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.orderBtnText}>
                  {totalAmount > 0 ? `Pay & Place Order · ₹${totalAmount}` : 'Place Order'}
                </Text>}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function DishRow({ dish, qty, onAdd, onRemove }: { dish: Dish; qty: number; onAdd: () => void; onRemove: () => void }) {
  return (
    <View style={s.dishRow}>
      <View style={s.dishInfo}>
        <Text style={s.dishName}>{dish.name}</Text>
        <Text style={s.dishPrice}>₹{dish.price}</Text>
      </View>
      <View style={s.qtyControl}>
        {qty > 0 ? (
          <>
            <TouchableOpacity style={s.qtyBtn} onPress={onRemove}>
              <Ionicons name="remove" size={16} color={colors.saffron} />
            </TouchableOpacity>
            <Text style={s.qtyText}>{qty}</Text>
          </>
        ) : null}
        <TouchableOpacity style={[s.qtyBtn, s.qtyBtnAdd]} onPress={onAdd}>
          <Ionicons name="add" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  skeletonWrap: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.sm },
  backBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.md },
  sectionTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal, marginTop: spacing.sm },
  empty: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textMuted },
  dishRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.cardBg, borderRadius: radius.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  dishInfo: { flex: 1 },
  dishName: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  dishPrice: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary, marginTop: 2 },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  qtyBtn: {
    width: 30, height: 30, borderRadius: 15, borderWidth: 1.5,
    borderColor: colors.saffron, justifyContent: 'center', alignItems: 'center',
  },
  qtyBtnAdd: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  qtyText: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal, minWidth: 16, textAlign: 'center' },
  toggleRow: { flexDirection: 'row', gap: spacing.sm },
  toggleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, paddingVertical: spacing.md, borderRadius: radius.md,
    borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.cardBg,
  },
  toggleBtnOn: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  toggleText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  toggleTextOn: { color: '#fff' },
  slotGrid: { gap: spacing.sm },
  slotBtn: {
    padding: spacing.md, borderRadius: radius.md, borderWidth: 1.5,
    borderColor: colors.border, backgroundColor: colors.cardBg,
  },
  slotBtnOn: { borderColor: colors.saffron, backgroundColor: colors.saffronLight },
  slotDay: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  slotTime: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary, marginTop: 2 },
  slotTextOn: { color: colors.saffronDark },
  input: {
    backgroundColor: colors.inputBg, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize,
    color: colors.charcoal, borderWidth: 1, borderColor: colors.border,
  },
  multiline: { height: 80, textAlignVertical: 'top' },
  summary: {
    backgroundColor: colors.cardBg, borderRadius: radius.lg,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, gap: spacing.sm,
  },
  summaryTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingSm.fontSize, color: colors.charcoal },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryItem: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  summaryAmt: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  summaryTotal: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  divider: { height: 1, backgroundColor: colors.border },
  hint: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary, marginTop: -spacing.sm },
  mapWrap: { borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  map: { width: '100%', height: 220 },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  addressText: { flex: 1, fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.charcoal },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, paddingTop: spacing.md },
  orderBtn: {
    backgroundColor: colors.saffron, paddingVertical: spacing.md,
    borderRadius: radius.lg, alignItems: 'center',
  },
  orderBtnDisabled: { opacity: 0.4 },
  orderBtnText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
});
