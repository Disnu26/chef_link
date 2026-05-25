import { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useMyChefProfile } from '@/hooks/useChefs';
import { useEarnings } from '@/hooks/useEarnings';
import type { EarningOrder } from '@/hooks/useEarnings';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListRowSkeleton } from '@/components/ui/SkeletonLoader';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

type Period = 'week' | 'month' | 'all';

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week',  label: 'This Week'  },
  { key: 'month', label: 'This Month' },
  { key: 'all',   label: 'All Time'   },
];

export default function EarningsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: chefProfile } = useMyChefProfile(user?.id ?? null);
  const { data, isLoading } = useEarnings(chefProfile?.id ?? null);
  const [period, setPeriod] = useState<Period>('month');

  const periodOrders = (data?.orders ?? []).filter((o) => {
    if (period === 'all') return true;
    const date = new Date(o.completed_at);
    const now = new Date();
    if (period === 'week') {
      const start = new Date(now);
      start.setDate(now.getDate() - now.getDay());
      start.setHours(0, 0, 0, 0);
      return date >= start;
    }
    return date >= new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const periodTotal = periodOrders.reduce((s, o) => s + o.chef_payout, 0);
  const periodLabel = PERIODS.find((p) => p.key === period)?.label ?? '';

  return (
    <SafeAreaView style={s.safe}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Earnings</Text>
        <View style={{ width: 38 }} />
      </View>

      {isLoading ? (
        <View style={s.skeletonWrap}>
          <ListRowSkeleton /><ListRowSkeleton /><ListRowSkeleton />
          <ListRowSkeleton /><ListRowSkeleton />
        </View>
      ) : (
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

          {/* Hero card */}
          <View style={s.heroCard}>
            <Text style={s.heroLabel}>{periodLabel} Earnings</Text>
            <Text style={s.heroAmount}>₹{periodTotal.toLocaleString('en-IN')}</Text>
            <Text style={s.heroSub}>
              {periodOrders.length} completed order{periodOrders.length !== 1 ? 's' : ''}
            </Text>

            {/* Period pills */}
            <View style={s.periodRow}>
              {PERIODS.map((p) => (
                <TouchableOpacity
                  key={p.key}
                  style={[s.periodPill, period === p.key && s.periodPillOn]}
                  onPress={() => setPeriod(p.key)}
                >
                  <Text style={[s.periodText, period === p.key && s.periodTextOn]}>{p.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Stat row */}
          <View style={s.statRow}>
            <StatCard
              icon="trending-up-outline"
              label="This Month"
              value={`₹${(data?.thisMonth ?? 0).toLocaleString('en-IN')}`}
              color={colors.saffron}
            />
            <StatCard
              icon="time-outline"
              label="This Week"
              value={`₹${(data?.thisWeek ?? 0).toLocaleString('en-IN')}`}
              color={colors.blue}
            />
            <StatCard
              icon="calculator-outline"
              label="Avg / Order"
              value={`₹${(data?.avgPerOrder ?? 0).toLocaleString('en-IN')}`}
              color={colors.forest}
            />
          </View>

          {/* Order list */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Order Breakdown</Text>
            {periodOrders.length === 0 ? (
              <EmptyState
                emoji="📭"
                title="No orders yet"
                subtitle="Completed orders will appear here"
              />
            ) : (
              periodOrders.map((o) => <EarningCard key={o.id} order={o} />)
            )}
          </View>

        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function StatCard({ icon, label, value, color }: {
  icon: string; label: string; value: string; color: string;
}) {
  return (
    <View style={[s.statCard, { borderTopColor: color }]}>
      <Ionicons name={icon as any} size={18} color={color} />
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

function EarningCard({ order }: { order: EarningOrder }) {
  const date = new Date(order.completed_at).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
  return (
    <View style={s.orderCard}>
      <View style={s.orderLeft}>
        <View style={s.orderIconWrap}>
          <Ionicons name="receipt-outline" size={18} color={colors.saffron} />
        </View>
        <View style={s.orderInfo}>
          <Text style={s.orderCustomer}>{order.customer_name}</Text>
          <Text style={s.orderDate}>{date}</Text>
          <Text style={s.orderFeeNote}>
            Order ₹{order.total_amount} · Fee deducted ₹{order.platform_fee}
          </Text>
        </View>
      </View>
      <View style={s.payoutWrap}>
        <Text style={s.payoutAmount}>+₹{order.chef_payout}</Text>
        <Text style={s.payoutLabel}>your share</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.sm,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  skeletonWrap: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.sm },
  headerTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal },
  scroll: { paddingBottom: spacing.xxxl },

  // Hero
  heroCard: {
    margin: spacing.xl, borderRadius: radius.xl,
    backgroundColor: colors.saffron, padding: spacing.xl, gap: spacing.sm,
  },
  heroLabel: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: 'rgba(255,255,255,0.8)' },
  heroAmount: { fontFamily: 'Inter-Bold', fontSize: 44, color: '#fff', lineHeight: 52 },
  heroSub: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: 'rgba(255,255,255,0.75)', marginBottom: spacing.sm },
  periodRow: { flexDirection: 'row', gap: spacing.sm },
  periodPill: {
    paddingHorizontal: spacing.md, paddingVertical: 6,
    borderRadius: radius.full, backgroundColor: 'rgba(255,255,255,0.2)',
  },
  periodPillOn: { backgroundColor: '#fff' },
  periodText: { fontFamily: 'Inter-Medium', fontSize: typography.bodySm.fontSize, color: 'rgba(255,255,255,0.85)' },
  periodTextOn: { color: colors.saffron },

  // Stat row
  statRow: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.xl, marginBottom: spacing.lg },
  statCard: {
    flex: 1, backgroundColor: colors.cardBg, borderRadius: radius.lg,
    padding: spacing.md, alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: colors.border, borderTopWidth: 3,
  },
  statValue: { fontFamily: 'Inter-Bold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  statLabel: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.textMuted, textAlign: 'center' },

  // Order list
  section: { paddingHorizontal: spacing.xl, gap: spacing.sm },
  sectionTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal, marginBottom: spacing.sm },
  orderCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.cardBg, borderRadius: radius.lg,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  orderLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  orderIconWrap: {
    width: 40, height: 40, borderRadius: radius.md,
    backgroundColor: colors.saffronLight, justifyContent: 'center', alignItems: 'center',
  },
  orderInfo: { flex: 1, gap: 2 },
  orderCustomer: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  orderDate: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  orderFeeNote: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.textMuted },
  payoutWrap: { alignItems: 'flex-end', gap: 2 },
  payoutAmount: { fontFamily: 'Inter-Bold', fontSize: typography.headingMd.fontSize, color: colors.forest },
  payoutLabel: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.textMuted },
});
