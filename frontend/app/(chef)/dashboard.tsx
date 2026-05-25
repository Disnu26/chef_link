import { useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useMyChefProfile } from '@/hooks/useChefs';
import { useMyDishes } from '@/hooks/useDishes';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/Badge';
import { StatCardSkeleton } from '@/components/ui/SkeletonLoader';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

export default function ChefDashboard() {
  const router = useRouter();
  const { user, profile } = useAuthStore();
  const { signOut } = useAuth();
  const { data: chefProfile, isLoading } = useMyChefProfile(user?.id ?? null);
  const { data: dishes } = useMyDishes(chefProfile?.id ?? null);

  useEffect(() => {
    if (!isLoading && chefProfile === null) {
      router.replace('/(chef)/onboarding');
    }
  }, [isLoading, chefProfile]);

  if (isLoading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.skeletonWrap}>
          <View style={s.statsRow}>
            <StatCardSkeleton /><StatCardSkeleton /><StatCardSkeleton />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!chefProfile) return null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = profile?.display_name || 'Chef';

  const activeDishes = dishes?.filter((d) => d.is_available).length ?? 0;
  const totalDishes = dishes?.length ?? 0;

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.greeting}>{greeting},</Text>
            <Text style={s.name}>{name} 👋</Text>
          </View>
          <View style={s.headerRight}>
            <Badge level={chefProfile.badge_level} size="md" />
            <TouchableOpacity
              style={s.logoutBtn}
              onPress={() =>
                Alert.alert('Sign Out', 'Are you sure?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Sign Out', style: 'destructive', onPress: signOut },
                ])
              }
            >
              <Ionicons name="log-out-outline" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats row */}
        <View style={s.statsRow}>
          <StatCard icon="star" value={chefProfile.average_rating.toFixed(1)} label="Rating" color={colors.saffron} />
          <StatCard icon="receipt-outline" value={String(chefProfile.total_orders)} label="Orders" color={colors.blue} />
          <StatCard icon="restaurant-outline" value={`${activeDishes}/${totalDishes}`} label="Dishes" color={colors.forest} />
        </View>

        {/* Location */}
        {chefProfile.location_text && (
          <View style={s.locationRow}>
            <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
            <Text style={s.locationText}>{chefProfile.location_text}</Text>
          </View>
        )}

        {/* Quick actions */}
        <Text style={s.sectionTitle}>Quick Actions</Text>
        <View style={s.actionsGrid}>
          <ActionButton
            icon="add-circle-outline"
            label="Add Dish"
            onPress={() => router.push('/(chef)/portfolio/add-dish')}
            color={colors.saffron}
          />
          <ActionButton
            icon="restaurant-outline"
            label="My Menu"
            onPress={() => router.push('/(chef)/portfolio')}
            color={colors.blue}
          />
          <ActionButton
            icon="calendar-outline"
            label="Schedule"
            onPress={() => router.push('/(chef)/schedule')}
            color={colors.forest}
          />
          <ActionButton
            icon="person-outline"
            label="Profile"
            onPress={() => router.push('/(chef)/profile')}
            color={colors.purple}
          />
          <ActionButton
            icon="cash-outline"
            label="Earnings"
            onPress={() => router.push('/(chef)/earnings')}
            color={colors.forest}
          />
        </View>

        {/* Bio */}
        {chefProfile.bio ? (
          <>
            <Text style={s.sectionTitle}>About You</Text>
            <View style={s.bioCard}>
              <Text style={s.bioText}>{chefProfile.bio}</Text>
            </View>
          </>
        ) : (
          <TouchableOpacity style={s.bioCta} onPress={() => router.push('/(chef)/profile/edit')}>
            <Text style={s.bioCtaText}>✏️  Add a bio so customers can discover you</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, value, label, color }: { icon: keyof typeof Ionicons.glyphMap; value: string; label: string; color: string }) {
  return (
    <View style={[s.statCard, { borderTopColor: color }]}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

function ActionButton({ icon, label, onPress, color }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; color: string }) {
  return (
    <TouchableOpacity style={s.actionBtn} onPress={onPress} activeOpacity={0.8}>
      <View style={[s.actionIcon, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text style={s.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerRight: { alignItems: 'flex-end', gap: 8 },
  logoutBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  skeletonWrap: { paddingHorizontal: spacing.xl, paddingTop: spacing.xxxl },
  greeting: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  name: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displayMd.fontSize, color: colors.charcoal },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  statCard: {
    flex: 1, backgroundColor: colors.cardBg, borderRadius: radius.lg, padding: spacing.md,
    alignItems: 'center', gap: 4, borderWidth: 1, borderColor: colors.border, borderTopWidth: 3,
  },
  statValue: { fontFamily: 'Inter-Bold', fontSize: 20, color: colors.charcoal },
  statLabel: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.textMuted },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  sectionTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingLg.fontSize, color: colors.charcoal, marginTop: spacing.sm },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  actionBtn: { width: '47%', backgroundColor: colors.cardBg, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border },
  actionIcon: { width: 44, height: 44, borderRadius: radius.md, justifyContent: 'center', alignItems: 'center' },
  actionLabel: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  bioCard: { backgroundColor: colors.cardBg, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  bioText: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, lineHeight: 22, color: colors.charcoal },
  bioCta: { backgroundColor: colors.saffronLight, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.saffron + '40' },
  bioCtaText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.saffronDark, textAlign: 'center' },
});
