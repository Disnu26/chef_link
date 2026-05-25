import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { ListRowSkeleton } from '@/components/ui/SkeletonLoader';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useOrder, useUpdateOrderStatus } from '@/hooks/useOrders';
import { useOrderReview } from '@/hooks/useReviews';
import { usePayOrder } from '@/hooks/usePayment';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { OrderStatus } from '@/types/database';

const STATUS_STEPS: OrderStatus[] = ['pending', 'accepted', 'cooking', 'ready', 'completed'];

function statusStyle(s: OrderStatus) {
  switch (s) {
    case 'pending':   return { bg: colors.amberLight,   text: colors.amber };
    case 'accepted':  return { bg: colors.blueLight,    text: colors.blue };
    case 'cooking':   return { bg: colors.saffronLight, text: colors.saffronDark };
    case 'ready':     return { bg: colors.forestLight,  text: colors.forest };
    case 'completed': return { bg: colors.inputBg,      text: colors.textSecondary };
    case 'cancelled': return { bg: colors.crimsonLight, text: colors.crimson };
  }
}

function statusLabel(s: OrderStatus) {
  const map: Record<OrderStatus, string> = {
    pending: 'Awaiting chef confirmation',
    accepted: 'Chef accepted your order',
    cooking: 'Chef is cooking',
    ready: 'Ready for pickup / delivery',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return map[s];
}

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: order, isLoading } = useOrder(id ?? null);
  const { mutateAsync: updateStatus, isPending } = useUpdateOrderStatus();
  const { data: existingReview } = useOrderReview(id ?? null);
  const { mutateAsync: payOrder, isPending: isPaying } = usePayOrder();

  const handleCancel = () => {
    Alert.alert('Cancel Order', 'Are you sure you want to cancel?', [
      { text: 'Keep Order', style: 'cancel' },
      {
        text: 'Cancel Order', style: 'destructive',
        onPress: async () => {
          try {
            await updateStatus({ orderId: id!, status: 'cancelled', customerId: user?.id });
          } catch {
            Alert.alert('Error', 'Could not cancel order.');
          }
        },
      },
    ]);
  };

  if (isLoading || !order) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.skeletonWrap}>
          <ListRowSkeleton /><ListRowSkeleton />
          <ListRowSkeleton /><ListRowSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  const st = statusStyle(order.status);
  const scheduledDate = new Date(order.scheduled_for).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
  });
  const stepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={s.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Order Detail</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Status hero */}
        <View style={[s.statusCard, { backgroundColor: st.bg }]}>
          <Text style={[s.statusLabel, { color: st.text }]}>{statusLabel(order.status)}</Text>
          {order.status !== 'cancelled' && order.status !== 'completed' && (
            <View style={s.progressRow}>
              {STATUS_STEPS.map((step, i) => (
                <View key={step} style={[s.progressDot, i <= stepIndex ? { backgroundColor: st.text } : {}]} />
              ))}
            </View>
          )}
        </View>

        {/* Chef & schedule */}
        <View style={s.card}>
          <Row icon="person-outline" label="Chef" value={order.chef_name ?? 'Chef'} />
          <Row icon="calendar-outline" label="Scheduled" value={scheduledDate} />
          <Row icon={order.delivery_type === 'pickup' ? 'walk-outline' : 'bicycle-outline'} label="Type" value={order.delivery_type === 'pickup' ? 'Pickup' : 'Delivery'} />
        </View>

        {/* Items */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Items</Text>
          {order.items.map((item) => (
            <View key={item.id} style={s.itemRow}>
              <Text style={s.itemName}>{item.dish_name} × {item.quantity}</Text>
              <Text style={s.itemAmt}>₹{item.unit_price * item.quantity}</Text>
            </View>
          ))}
          <View style={s.divider} />
          <View style={s.itemRow}>
            <Text style={s.itemName}>Platform fee</Text>
            <Text style={s.itemAmt}>₹{order.platform_fee}</Text>
          </View>
          <View style={s.itemRow}>
            <Text style={s.totalLabel}>Total</Text>
            <Text style={s.totalAmt}>₹{order.total_amount}</Text>
          </View>
        </View>

        {/* Special note */}
        {order.special_note ? (
          <View style={s.card}>
            <Text style={s.cardTitle}>Special Note</Text>
            <Text style={s.noteText}>{order.special_note}</Text>
          </View>
        ) : null}

        {/* Track Order — active orders */}
        {(['accepted', 'cooking', 'ready'] as const).includes(order.status as any) && (
          <TouchableOpacity
            style={s.trackBtn}
            onPress={() => router.push(`/(customer)/orders/track/${order.id}`)}
          >
            <Ionicons name="navigate" size={18} color="#fff" />
            <Text style={s.trackBtnText}>Track Order Live</Text>
          </TouchableOpacity>
        )}

        {/* Pay Now — unpaid orders */}
        {order.payment_status === 'pending' && order.status !== 'cancelled' && (
          <TouchableOpacity
            style={s.payBtn}
            disabled={isPaying}
            onPress={async () => {
              try {
                await payOrder({
                  orderId: order.id,
                  amount: order.total_amount,
                  customerId: order.customer_id,
                });
                Alert.alert('Payment successful!', 'Your order is now paid.');
              } catch (e: unknown) {
                const rzpErr = e as { code?: number; description?: string };
                if (rzpErr.code !== 0) {
                  Alert.alert('Payment failed', rzpErr.description ?? 'Please try again.');
                }
              }
            }}
          >
            {isPaying
              ? <ActivityIndicator size="small" color="#fff" />
              : <Text style={s.payBtnText}>Pay Now · ₹{order.total_amount}</Text>}
          </TouchableOpacity>
        )}

        {/* Cancel button — only for pending orders */}
        {order.status === 'pending' && (
          <TouchableOpacity style={s.cancelBtn} onPress={handleCancel} disabled={isPending}>
            {isPending
              ? <ActivityIndicator size="small" color={colors.crimson} />
              : <Text style={s.cancelText}>Cancel Order</Text>}
          </TouchableOpacity>
        )}

        {/* Review CTA — completed orders only */}
        {order.status === 'completed' && (
          existingReview
            ? (
              <View style={s.reviewedBadge}>
                <Ionicons name="checkmark-circle" size={18} color={colors.forest} />
                <Text style={s.reviewedText}>You reviewed this order</Text>
              </View>
            )
            : (
              <TouchableOpacity style={s.reviewBtn} onPress={() => router.push(`/(customer)/orders/review/${order.id}`)}>
                <Ionicons name="star-outline" size={18} color="#fff" />
                <Text style={s.reviewBtnText}>Leave a Review</Text>
              </TouchableOpacity>
            )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={s.row}>
      <Ionicons name={icon as any} size={16} color={colors.textSecondary} />
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  skeletonWrap: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.sm },
  headerTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.md },
  statusCard: { borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, alignItems: 'center' },
  statusLabel: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, textAlign: 'center' },
  progressRow: { flexDirection: 'row', gap: spacing.sm },
  progressDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  card: {
    backgroundColor: colors.cardBg, borderRadius: radius.lg,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, gap: spacing.sm,
  },
  cardTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingSm.fontSize, color: colors.charcoal },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowLabel: { fontFamily: 'Inter-Medium', fontSize: typography.bodySm.fontSize, color: colors.textSecondary, width: 72 },
  rowValue: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.charcoal, flex: 1 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between' },
  itemName: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  itemAmt: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  totalLabel: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  totalAmt: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  divider: { height: 1, backgroundColor: colors.border },
  noteText: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.charcoal, lineHeight: 22 },
  trackBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
    backgroundColor: colors.blue ?? colors.saffron, paddingVertical: spacing.base, borderRadius: radius.lg,
  },
  trackBtnText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
  payBtn: {
    backgroundColor: colors.forest, paddingVertical: spacing.base,
    borderRadius: radius.lg, alignItems: 'center',
  },
  payBtnText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
  cancelBtn: {
    borderWidth: 1, borderColor: colors.crimsonLight, borderRadius: radius.lg,
    paddingVertical: spacing.base, alignItems: 'center', backgroundColor: colors.crimsonLight,
  },
  cancelText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: colors.crimson },
  reviewBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
    backgroundColor: colors.saffronDark, borderRadius: radius.lg, paddingVertical: spacing.base,
  },
  reviewBtnText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
  reviewedBadge: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
    backgroundColor: colors.forestLight, borderRadius: radius.lg, paddingVertical: spacing.md,
    borderWidth: 1, borderColor: colors.forest + '40',
  },
  reviewedText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.forest },
});
