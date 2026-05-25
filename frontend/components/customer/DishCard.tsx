import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { Dish } from '@/types/database';

const DIET_COLOR: Record<string, string> = {
  veg: colors.forest,
  vegan: colors.forest,
  jain: colors.forest,
  non_veg: colors.crimson,
};

const SPICE_LABEL: Record<string, string> = {
  mild: '🌶️',
  medium: '🌶️🌶️',
  hot: '🌶️🌶️🌶️',
};

interface Props {
  dish: Dish;
  onPress?: () => void;
}

export function DishCard({ dish, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <Image source={{ uri: dish.image_url }} style={styles.image} contentFit="cover" />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View
            style={[styles.dietDot, { backgroundColor: DIET_COLOR[dish.diet_type] ?? colors.textMuted }]}
          />
          <Text style={styles.name} numberOfLines={1}>{dish.name}</Text>
        </View>
        {dish.description ? (
          <Text style={styles.desc} numberOfLines={2}>{dish.description}</Text>
        ) : null}
        <View style={styles.footer}>
          <Text style={styles.price}>₹{dish.price}</Text>
          <Text style={styles.spice}>{SPICE_LABEL[dish.spice_level]}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.cardBg,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: 96, height: 96 },
  body: { flex: 1, padding: spacing.md, justifyContent: 'space-between' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dietDot: { width: 8, height: 8, borderRadius: 4, borderWidth: 1, borderColor: colors.border },
  name: {
    flex: 1,
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.headingMd.fontSize,
    color: colors.charcoal,
  },
  desc: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.bodySm.fontSize,
    color: colors.textSecondary,
    marginTop: 2,
  },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  price: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.headingMd.fontSize,
    color: colors.saffron,
  },
  spice: { fontSize: 12 },
});
