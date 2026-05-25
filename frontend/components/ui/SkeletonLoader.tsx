import { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';

// ─── Base animated box ────────────────────────────────────────────────────────

interface SkeletonBoxProps {
  width?: number | string;
  height: number;
  borderRadius?: number;
  style?: object;
}

export function SkeletonBox({ width = '100%', height, borderRadius = radius.md, style }: SkeletonBoxProps) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 800, useNativeDriver: true }),
      ]),
    ).start();
  }, []);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.7] });

  return (
    <Animated.View
      style={[
        { width: width as any, height, borderRadius, backgroundColor: colors.border },
        { opacity },
        style,
      ]}
    />
  );
}

// ─── ChefCard skeleton (148 × ~200) ──────────────────────────────────────────

export function ChefCardSkeleton() {
  return (
    <View style={sk.card}>
      <SkeletonBox width={64} height={64} borderRadius={32} />
      <SkeletonBox height={14} width="80%" style={{ marginTop: 6 }} />
      <SkeletonBox height={11} width="50%" />
      <SkeletonBox height={11} width="60%" />
      <SkeletonBox height={11} width="40%" />
    </View>
  );
}

// ─── OrderRow skeleton ────────────────────────────────────────────────────────

export function OrderRowSkeleton() {
  return (
    <View style={sk.orderRow}>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <SkeletonBox height={14} width="55%" />
        <SkeletonBox height={11} width="40%" />
      </View>
      <View style={{ alignItems: 'flex-end', gap: spacing.xs }}>
        <SkeletonBox height={22} width={72} borderRadius={radius.full} />
        <SkeletonBox height={14} width={48} />
      </View>
    </View>
  );
}

// ─── StatCard skeleton (dashboard 3-up row) ───────────────────────────────────

export function StatCardSkeleton() {
  return (
    <View style={sk.statCard}>
      <SkeletonBox width={24} height={24} borderRadius={radius.sm} />
      <SkeletonBox height={20} width="60%" />
      <SkeletonBox height={11} width="50%" />
    </View>
  );
}

// ─── Generic list row skeleton ────────────────────────────────────────────────

export function ListRowSkeleton() {
  return (
    <View style={sk.listRow}>
      <SkeletonBox width={44} height={44} borderRadius={radius.md} />
      <View style={{ flex: 1, gap: spacing.xs }}>
        <SkeletonBox height={14} width="65%" />
        <SkeletonBox height={11} width="40%" />
      </View>
    </View>
  );
}

// ─── DishGrid skeleton (2-column grid) ───────────────────────────────────────

export function DishGridSkeleton() {
  return (
    <View style={sk.dishGridWrap}>
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={sk.dishCard}>
          <SkeletonBox height={110} borderRadius={radius.md} />
          <SkeletonBox height={13} width="75%" style={{ marginTop: 6 }} />
          <SkeletonBox height={11} width="50%" />
        </View>
      ))}
    </View>
  );
}

const sk = StyleSheet.create({
  card: {
    width: 148,
    backgroundColor: colors.cardBg,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  orderRow: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.cardBg,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 80,
  },
  listRow: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dishGridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dishCard: {
    width: '48%',
    backgroundColor: colors.cardBg,
    borderRadius: radius.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
});
