import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.hero}>
          <Text style={s.logoEmoji}>🍳</Text>
          <Text style={s.brand}>ChefLink</Text>
          <Text style={s.tagline}>Chennai's homemade food marketplace</Text>
        </View>

        <View style={s.actions}>
          <TouchableOpacity
            style={s.primaryBtn}
            onPress={() => router.push('/(auth)/role-select')}
            activeOpacity={0.85}
          >
            <Text style={s.primaryBtnText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={s.secondaryBtn}
            onPress={() => router.push('/(auth)/login')}
            activeOpacity={0.85}
          >
            <Text style={s.secondaryBtnText}>I already have an account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  logoEmoji: { fontSize: 88 },
  brand: {
    fontFamily: 'PlayfairDisplay-Bold',
    fontSize: 42,
    color: colors.charcoal,
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.bodyMd.fontSize,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  actions: { gap: spacing.md },
  primaryBtn: {
    backgroundColor: colors.saffron,
    paddingVertical: spacing.base,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.button.fontSize,
    color: '#FFFFFF',
  },
  secondaryBtn: {
    paddingVertical: spacing.base,
    borderRadius: radius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardBg,
  },
  secondaryBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.button.fontSize,
    color: colors.charcoal,
  },
});
