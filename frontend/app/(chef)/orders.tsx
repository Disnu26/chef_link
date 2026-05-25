import { useState, memo } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TouchableOpacity, Alert, Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useMyChefProfile } from '@/hooks/useChefs';
import { useChefOrders, useUpdateOrderStatus } from '@/hooks/useOrders';
import { useShareLocation } from '@/hooks/useTracking';
import { EmptyState } from '@/components/ui/EmptyState';
import { OrderRowSkeleton } from '@/components/ui/SkeletonLoader';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { OrderStatus } from '@/types/database';
import type { OrderWithMeta } from '@/hooks/useOrders';

type Tab = 'pending' | 'active' | 'history';

const ACTIVE_STATUSES: OrderStatus[] = ['accepted', 'cooking', 'ready'];
const HISTORY_STATUSES: OrderStatus[] = ['completed', 'cancelled'];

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

function nextActionLabel(s: OrderStatus): string | null {
  switch (s) {
    case 'accepted': return 'Mark Cooking';
    case 'cooking':  return 'Mark Ready';
    case 'ready':    return 'Complete';
    default:         return null;
  }
}

function nextStatus(s: OrderStatus): OrderStatus | null {
  switch (s) {
    case 'accepted': return 'cooking';
    case 'cooking':  return 'ready';
    case 'ready':    return 'completed';
    default:         return null;
  }
}

function LocationShareRow({
  orderId,
  chefProfileId,
}: {
  orderId: string;
  chefProfileId: string;
}) {
  const [sharing, setSharing] = useState(false);
  useShareLocation(orderId, chefProfileId, sharing);
  return (
    <View style={s.shareRow}>
      <Ionicons name={sharing ? 'navigate' : 'navigate-outline'} size={15} color={sharing ? colors.forest : colors.textSecondary} />
      <Text style={[s.shareText, sharing && { color: colors.forest }]}>
        {sharing ? 'Sharing location' : 'Share location'}
      </Text>
      <Switch
        value={sharing}
        onValueChange={setSharing}
        trackColor={{ true: colors.forest, false: colors.border }}
        thumbColor={colors.cardBg}
        style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
      />
    </View>
  );
}

export default function ChefOrdersScreen() {
  const { user } = useAuthStore();
  const { data: chefProfile } = useMyChefProfile(user?.id ?? null);
  const { data: orders, isLoading, refetch } = useChefOrders(chefProfile?.id ?? null);
  const { mutateAsync: updateStatus } = useUpdateOrderStatus();
  const [tab, setTab] = useState<Tab>('pending');

  const filtered = (orders ?? []).filter((o) => {
    if (tab === 'pending') return o.status === 'pending';
    if (tab === 'active') return ACTIVE_STATUSES.includes(o.status);
    return HISTORY_STATUSES.includes(o.status);
  });

  const handleAccept = async (order: OrderWithMeta) => {
    try {
      await updateStatus({ orderId: order.id, status: 'accepted', chefProfileId: chefProfile?.id, customerId: order.customer_id });
    } catch {
      Alert.alert('Error', 'Could not accept order.');
    }
  };

  const handleDecline = (order: OrderWithMeta) => {
    Alert.alert('Decline Order', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Decline', style: 'destructive',
        onPress: async () => {
          try {
            await updateStatus({ orderId: order.id, status: 'cancelled', chefProfileId: chefProfile?.id, customerId: order.customer_id });
          } catch {
            Alert.alert('Error', 'Could not decline order.');
          }
        },
      },
    ]);
  };

  const handleAdvance = async (order: OrderWithMeta) => {
    const next = nextStatus(order.status);
    if (!next) return;
    try {
      await updateStatus({ orderId: order.id, status: next, chefProfileId: chefProfile?.id, customerId: order.customer_id });
    } catch {
      Alert.alert('Error', 'Could not update order.');
    }
  };

  const pendingCount = (orders ?? []).filter((o) => o.status === 'pending').length;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>Orders</Text>
        <TouchableOpacity
          onPress={() => refetch()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={{ padding: 4 }}
        >
          <Text style={s.refresh}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={s.tabs}>
        {(['pending', 'active', 'history'] as Tab[]).map((t) => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabOn]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && s.tabTextOn]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
              {t === 'pending' && pendingCount > 0 ? ` (${pendingCount})` : ''}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View style={s.skeletonList}>
          <OrderRowSkeleton /><OrderRowSkeleton /><OrderRowSkeleton />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(o) => o.id}
          contentContainerStyle={s.list}
          ListEmptyComponent={
            <EmptyState
              emoji={tab === 'pending' ? '📬' : tab === 'active' ? '🍳' : '📋'}
              title={tab === 'pending' ? 'No pending orders' : tab === 'active' ? 'No active orders' : 'No order history'}
            />
          }
          renderItem={({ item }) => (
            <OrderCard
              order={item}
              chefProfileId={chefProfile?.id}
              onAccept={item.status === 'pending' ? () => handleAccept(item) : undefined}
              onDecline={item.status === 'pending' ? () => handleDecline(item) : undefined}
              onAdvance={nextStatus(item.status) ? () => handleAdvance(item) : undefined}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const OrderCard = memo(function OrderCard({
  order,
  chefProfileId,
  onAccept,
  onDecline,
  onAdvance,
}: {
  order: OrderWithMeta;
  chefProfileId?: string;
  onAccept?: () => void;
  onDecline?: () => void;
  onAdvance?: () => void;
}) {
  const st = statusStyle(order.status);
  const date = new Date(order.scheduled_for).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
  const actionLabel = nextActionLabel(order.status);

  return (
    <View style={s.card}>
      <View style={s.cardTop}>
        <View style={s.cardLeft}>
          <Text style={s.customerName}>{order.customer_name ?? 'Customer'}</Text>
          <Text style={s.cardDate}>{date}</Text>
        </View>
        <View style={[s.badge, { backgroundColor: st.bg }]}>
          <Text style={[s.badgeText, { color: st.text }]}>{order.status}</Text>
        </View>
      </View>

      <View style={s.itemsList}>
        {order.items.map((item) => (
          <Text key={item.id} style={s.itemText}>· {item.dish_name} × {item.quantity}</Text>
        ))}
      </View>

      <View style={s.cardFooter}>
        <Text style={s.amount}>₹{order.chef_payout} (your payout)</Text>
        {order.special_note ? <Text style={s.note} numberOfLines={1}>"{order.special_note}"</Text> : null}
      </View>

      {/* Location sharing — cooking / ready */}
      {onAdvance && chefProfileId && (
        <LocationShareRow orderId={order.id} chefProfileId={chefProfileId} />
      )}

      {/* Action buttons */}
      {(onAccept || onAdvance) && (
        <View style={s.actions}>
          {onDecline && (
            <TouchableOpacity style={s.declineBtn} onPress={onDecline}>
              <Text style={s.declineText}>Decline</Text>
            </TouchableOpacity>
          )}
          {onAccept && (
            <TouchableOpacity style={s.acceptBtn} onPress={onAccept}>
              <Text style={s.acceptText}>Accept</Text>
            </TouchableOpacity>
          )}
          {onAdvance && actionLabel && (
            <TouchableOpacity style={s.acceptBtn} onPress={onAdvance}>
              <Text style={s.acceptText}>{actionLabel}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  skeletonList: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, gap: spacing.sm },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.md,
  },
  title: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displaySm.fontSize, color: colors.charcoal },
  refresh: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.saffron },
  tabs: {
    flexDirection: 'row', paddingHorizontal: spacing.xl,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: colors.saffron },
  tabText: { fontFamily: 'Inter-Medium', fontSize: typography.bodySm.fontSize, color: colors.textMuted },
  tabTextOn: { color: colors.saffron },
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.sm },
  card: {
    backgroundColor: colors.cardBg, borderRadius: radius.lg,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, gap: spacing.sm,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardLeft: { gap: 2 },
  customerName: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  cardDate: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full },
  badgeText: { fontFamily: 'Inter-SemiBold', fontSize: typography.caption.fontSize },
  itemsList: { gap: 2 },
  itemText: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  cardFooter: { gap: 2 },
  amount: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.forest },
  note: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textMuted, fontStyle: 'italic' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  declineBtn: {
    flex: 1, paddingVertical: spacing.sm, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.crimsonLight, alignItems: 'center', backgroundColor: colors.crimsonLight,
  },
  declineText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: colors.crimson },
  acceptBtn: {
    flex: 1, paddingVertical: spacing.sm, borderRadius: radius.md,
    backgroundColor: colors.saffron, alignItems: 'center',
  },
  acceptText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
  shareRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border,
  },
  shareText: { flex: 1, fontFamily: 'Inter-Medium', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
});
