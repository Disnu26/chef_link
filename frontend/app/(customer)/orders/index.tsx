import { memo } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useMyOrders } from '@/hooks/useOrders';
import { OrderRowSkeleton } from '@/components/ui/SkeletonLoader';
import { EmptyState } from '@/components/ui/EmptyState';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { OrderStatus } from '@/types/database';
import type { OrderWithMeta } from '@/hooks/useOrders';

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
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function CustomerOrdersScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: orders, isLoading, refetch } = useMyOrders(user?.id ?? null);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>My Orders</Text>
        <TouchableOpacity
          onPress={() => refetch()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={{ padding: 4 }}
        >
          <Ionicons name="refresh-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={s.skeletonList}>
          <OrderRowSkeleton /><OrderRowSkeleton /><OrderRowSkeleton />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o.id}
          contentContainerStyle={s.list}
          ListEmptyComponent={<EmptyState emoji="🧾" title="No orders yet" subtitle="Book a meal from a chef to get started" />}
          renderItem={({ item }) => <OrderCard order={item} onPress={() => router.push(`/(customer)/orders/${item.id}`)} />}
        />
      )}
    </SafeAreaView>
  );
}

const OrderCard = memo(function OrderCard({ order, onPress }: { order: OrderWithMeta; onPress: () => void }) {
  const st = statusStyle(order.status);
  const date = new Date(order.scheduled_for).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
  return (
    <Pressable
      style={({ pressed }) => [s.card, pressed && { opacity: 0.88 }]}
      onPress={onPress}
    >
      <View style={s.cardTop}>
        <View>
          <Text style={s.cardChef}>{order.chef_name ?? 'Chef'}</Text>
          <Text style={s.cardDate}>{date}</Text>
        </View>
        <View style={[s.badge, { backgroundColor: st.bg }]}>
          <Text style={[s.badgeText, { color: st.text }]}>{statusLabel(order.status)}</Text>
        </View>
      </View>
      <View style={s.cardBottom}>
        <Text style={s.cardItems}>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</Text>
        <Text style={s.cardAmount}>₹{order.total_amount}</Text>
      </View>
    </Pressable>
  );
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.md,
  },
  title: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displaySm.fontSize, color: colors.charcoal },
  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.sm },
  skeletonList: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, gap: spacing.sm },
  card: {
    backgroundColor: colors.cardBg, borderRadius: radius.lg,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, gap: spacing.sm,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardChef: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  cardDate: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary, marginTop: 2 },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full },
  badgeText: { fontFamily: 'Inter-SemiBold', fontSize: typography.caption.fontSize },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  cardItems: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textMuted },
  cardAmount: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
});
