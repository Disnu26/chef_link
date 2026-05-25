import { memo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { NearbyChef } from '@/types/database';

interface Props {
  chef: NearbyChef;
}

export const ChefCard = memo(function ChefCard({ chef }: Props) {
  const router = useRouter();

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push({ pathname: '/(customer)/chef/[id]', params: { id: chef.user_id } })}
    >
      <View style={styles.avatarRow}>
        <Avatar uri={chef.avatar_url} name={chef.display_name} size={64} />
        {chef.is_available_today && <View style={styles.availDot} />}
      </View>

      <Text style={styles.name} numberOfLines={1}>{chef.display_name}</Text>

      <View style={styles.ratingRow}>
        <StarRating rating={chef.average_rating} size={12} />
        <Text style={styles.ratingText}>
          {chef.average_rating.toFixed(1)} ({chef.total_reviews})
        </Text>
      </View>

      <Badge level={chef.badge_level} size="sm" />

      <View style={styles.meta}>
        <Ionicons name="location-outline" size={11} color={colors.textMuted} />
        <Text style={styles.metaText}>{chef.distance_km.toFixed(1)} km</Text>
      </View>

      {chef.specializations.length > 0 && (
        <Text style={styles.cuisine} numberOfLines={1}>
          {chef.specializations.slice(0, 2).join(' · ')}
        </Text>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    width: 148,
    backgroundColor: colors.cardBg,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  pressed: { opacity: 0.88, transform: [{ scale: 0.97 }] },
  avatarRow: { position: 'relative', alignSelf: 'flex-start' },
  availDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.forest,
    borderWidth: 1,
    borderColor: colors.cardBg,
  },
  name: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.headingMd.fontSize,
    color: colors.charcoal,
    marginTop: 2,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  metaText: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.caption.fontSize,
    color: colors.textMuted,
  },
  cuisine: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
});
