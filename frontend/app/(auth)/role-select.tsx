import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

type Role = 'customer' | 'chef';

const ROLES = [
  {
    value: 'customer' as Role,
    emoji: '🍽️',
    title: 'I want to order food',
    subtitle: 'Discover home chefs, book meals, and enjoy authentic flavours.',
  },
  {
    value: 'chef' as Role,
    emoji: '👨‍🍳',
    title: 'I want to cook & earn',
    subtitle: 'Share your recipes, take orders, and grow your culinary brand.',
  },
];

export default function RoleSelectScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<Role | null>(null);

  const handleContinue = () => {
    if (!selected) return;
    router.push({ pathname: '/(auth)/create-profile', params: { role: selected } });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>How will you use{'\n'}ChefLink?</Text>
          <Text style={styles.subtitle}>You can always switch later.</Text>
        </View>

        <View style={styles.cards}>
          {ROLES.map((role) => {
            const isSelected = selected === role.value;
            return (
              <TouchableOpacity
                key={role.value}
                style={[styles.card, isSelected && styles.cardSelected]}
                onPress={() => setSelected(role.value)}
                activeOpacity={0.8}
              >
                <Text style={styles.cardEmoji}>{role.emoji}</Text>
                <Text style={[styles.cardTitle, isSelected && styles.cardTitleSelected]}>
                  {role.title}
                </Text>
                <Text style={styles.cardSubtitle}>{role.subtitle}</Text>
                {isSelected && <View style={styles.selectedIndicator} />}
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.button, !selected && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={!selected}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xxxl,
    justifyContent: 'space-between',
  },
  header: {
    gap: spacing.sm,
  },
  title: {
    fontFamily: 'PlayfairDisplay-Bold',
    fontSize: typography.displayLg.fontSize,
    lineHeight: typography.displayLg.lineHeight,
    color: colors.charcoal,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.bodyMd.fontSize,
    lineHeight: typography.bodyMd.lineHeight,
    color: colors.textSecondary,
  },
  cards: {
    gap: spacing.md,
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  cardSelected: {
    borderColor: colors.saffron,
    backgroundColor: colors.saffronLight,
  },
  cardEmoji: {
    fontSize: 40,
    marginBottom: spacing.xs,
  },
  cardTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.headingLg.fontSize,
    lineHeight: typography.headingLg.lineHeight,
    color: colors.charcoal,
  },
  cardTitleSelected: {
    color: colors.saffronDark,
  },
  cardSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.bodyMd.fontSize,
    lineHeight: typography.bodyMd.lineHeight,
    color: colors.textSecondary,
  },
  selectedIndicator: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 20,
    height: 20,
    borderRadius: radius.full,
    backgroundColor: colors.saffron,
  },
  button: {
    backgroundColor: colors.saffron,
    paddingVertical: spacing.base,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.button.fontSize,
    color: '#FFFFFF',
  },
});
