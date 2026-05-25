import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useChefPublicProfile } from '@/hooks/useChefs';
import { useChefDishes } from '@/hooks/useDishes';
import { useChefReviews } from '@/hooks/useReviews';
import { useSavedChefIds, useToggleSaveChef } from '@/hooks/useSavedChefs';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { DishCard } from '@/components/customer/DishCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListRowSkeleton } from '@/components/ui/SkeletonLoader';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

export default function ChefProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();

  const { data, isLoading } = useChefPublicProfile(id ?? null);
  const { data: dishes, isLoading: dishesLoading } = useChefDishes(data?.chefProfile?.id ?? null);
  const { data: reviews } = useChefReviews(data?.chefProfile?.id ?? null);
  const { data: savedIds } = useSavedChefIds(user?.id ?? null);
  const { mutate: toggleSave } = useToggleSaveChef();

  const isSaved = savedIds?.includes(data?.chefProfile?.id ?? '') ?? false;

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

  if (!data) return null;

  const { profile, chefProfile } = data;

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header row */}
        <View style={s.topBar}>
          <TouchableOpacity style={s.back} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
          </TouchableOpacity>
          {user && data?.chefProfile && (
            <TouchableOpacity
              style={s.heartBtn}
              onPress={() => toggleSave({ customerId: user.id, chefId: data.chefProfile.id, isSaved })}
            >
              <Ionicons name={isSaved ? 'heart' : 'heart-outline'} size={24} color={isSaved ? colors.crimson : colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Hero */}
        <View style={s.hero}>
          <Avatar uri={profile.avatar_url} name={profile.display_name} size={88} />
          <Text style={s.chefName}>{profile.display_name}</Text>
          <Badge level={chefProfile.badge_level} size="md" />

          <View style={s.ratingRow}>
            <StarRating rating={chefProfile.average_rating} size={16} />
            <Text style={s.ratingText}>
              {chefProfile.average_rating.toFixed(1)} · {chefProfile.total_reviews} reviews
            </Text>
          </View>

          <View style={s.metaRow}>
            {chefProfile.location_text && (
              <View style={s.metaChip}>
                <Ionicons name="location-outline" size={13} color={colors.textSecondary} />
                <Text style={s.metaText}>{chefProfile.location_text}</Text>
              </View>
            )}
            {chefProfile.experience_years > 0 && (
              <View style={s.metaChip}>
                <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
                <Text style={s.metaText}>{chefProfile.experience_years}y exp</Text>
              </View>
            )}
            <View style={s.metaChip}>
              <Ionicons name="bag-handle-outline" size={13} color={colors.textSecondary} />
              <Text style={s.metaText}>{chefProfile.total_orders} orders</Text>
            </View>
          </View>
        </View>

        {/* Specializations */}
        {chefProfile.specializations.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Specialises in</Text>
            <View style={s.tagRow}>
              {chefProfile.specializations.map((sp) => (
                <View key={sp} style={s.tag}>
                  <Text style={s.tagText}>{sp}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Bio */}
        {chefProfile.bio && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>About</Text>
            <Text style={s.bioText}>{chefProfile.bio}</Text>
          </View>
        )}

        {/* Menu */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Menu ({dishes?.length ?? 0} dishes)</Text>
          {dishesLoading ? (
            <View style={s.dishSkeletonList}>
              <ListRowSkeleton /><ListRowSkeleton /><ListRowSkeleton />
            </View>
          ) : !dishes?.length ? (
            <EmptyState emoji="🍽️" title="No dishes listed yet" />
          ) : (
            <View style={s.dishList}>
              {dishes.map((dish) => (
                <DishCard key={dish.id} dish={dish} />
              ))}
            </View>
          )}
        </View>

        {/* Reviews */}
        {reviews && reviews.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Reviews ({reviews.length})</Text>
            {reviews.slice(0, 5).map((rev) => (
              <View key={rev.id} style={s.reviewCard}>
                <View style={s.reviewHeader}>
                  <Text style={s.reviewAuthor}>{rev.customer_name ?? 'Customer'}</Text>
                  <View style={s.reviewStars}>
                    {[1,2,3,4,5].map((n) => (
                      <Ionicons key={n} name={n <= rev.rating ? 'star' : 'star-outline'} size={12} color={colors.saffron} />
                    ))}
                  </View>
                </View>
                {rev.tags && rev.tags.length > 0 && (
                  <View style={s.reviewTags}>
                    {rev.tags.map((t) => (
                      <View key={t} style={s.reviewTag}>
                        <Text style={s.reviewTagText}>{t}</Text>
                      </View>
                    ))}
                  </View>
                )}
                {rev.comment ? <Text style={s.reviewComment}>{rev.comment}</Text> : null}
              </View>
            ))}
          </View>
        )}

        {/* Order CTA */}
        <View style={s.ctaBar}>
          <TouchableOpacity style={s.ctaBtn} onPress={() => router.push(`/(customer)/book/${chefProfile.id}`)}>
            <Text style={s.ctaText}>Book a Meal</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.sm },
  back: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  heartBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  skeletonWrap: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.sm },
  dishSkeletonList: { gap: spacing.sm },
  hero: { alignItems: 'center', paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, gap: spacing.sm },
  chefName: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displayMd.fontSize, color: colors.charcoal, textAlign: 'center', marginTop: spacing.sm },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  ratingText: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.inputBg, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full },
  metaText: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  section: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, gap: spacing.sm },
  sectionTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingLg.fontSize, color: colors.charcoal },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tag: { backgroundColor: colors.saffronLight, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full },
  tagText: { fontFamily: 'Inter-Medium', fontSize: typography.bodySm.fontSize, color: colors.saffronDark },
  bioText: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, lineHeight: 22, color: colors.charcoal },
  dishList: { gap: spacing.sm },
  ctaBar: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, paddingTop: spacing.sm },
  ctaBtn: { backgroundColor: colors.saffronDark, paddingVertical: spacing.base, borderRadius: radius.lg, alignItems: 'center' },
  ctaText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
  reviewCard: {
    backgroundColor: colors.cardBg, borderRadius: radius.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, gap: spacing.sm,
  },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reviewAuthor: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodySm.fontSize, color: colors.charcoal },
  reviewStars: { flexDirection: 'row', gap: 2 },
  reviewTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  reviewTag: { backgroundColor: colors.saffronLight, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.full },
  reviewTagText: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.saffronDark },
  reviewComment: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary, lineHeight: 18 },
});
