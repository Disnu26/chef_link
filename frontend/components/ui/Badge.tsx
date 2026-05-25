import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import type { BadgeLevel } from '@/types/database';

const BADGE_META: Record<
  BadgeLevel,
  { label: string; icon: keyof typeof Ionicons.glyphMap; color: string; bg: string } | null
> = {
  none: null,
  fssai: { label: 'FSSAI', icon: 'shield-checkmark', color: colors.forest, bg: colors.forestLight },
  institute: { label: 'Certified', icon: 'school', color: colors.blue, bg: colors.blueLight },
  masterchef: { label: 'Master Chef', icon: 'trophy', color: colors.amber, bg: colors.amberLight },
  celebrity: { label: 'Celebrity', icon: 'star', color: colors.purple, bg: colors.purpleLight },
};

interface Props {
  level: BadgeLevel;
  size?: 'sm' | 'md';
}

export function Badge({ level, size = 'sm' }: Props) {
  const meta = BADGE_META[level];
  if (!meta) return null;

  const isSmall = size === 'sm';
  return (
    <View style={[styles.chip, { backgroundColor: meta.bg }, isSmall && styles.chipSm]}>
      <Ionicons name={meta.icon} size={isSmall ? 10 : 13} color={meta.color} />
      <Text style={[styles.label, { color: meta.color }, isSmall && styles.labelSm]}>
        {meta.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 99,
  },
  chipSm: { paddingHorizontal: 6, paddingVertical: 2 },
  label: { fontFamily: 'Inter-SemiBold', fontSize: 12 },
  labelSm: { fontSize: 10 },
});
