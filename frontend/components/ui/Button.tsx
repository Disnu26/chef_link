import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

type Variant = 'primary' | 'secondary' | 'destructive' | 'ghost';
type Size    = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = true,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        sizeStyle[size],
        variantStyle[variant].container,
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' || variant === 'destructive' ? '#FFFFFF' : colors.saffron} />
      ) : (
        <Text style={[styles.label, sizeText[size], variantStyle[variant].text]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: { alignSelf: 'stretch' },
  pressed: { opacity: 0.88, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.4 },
  label: { fontFamily: 'Inter-SemiBold' },
});

const sizeStyle = StyleSheet.create({
  sm: { paddingVertical: spacing.sm,   paddingHorizontal: spacing.md,   minHeight: 36 },
  md: { paddingVertical: spacing.base, paddingHorizontal: spacing.xl,   minHeight: 46 },
  lg: { paddingVertical: spacing.lg,   paddingHorizontal: spacing.xxxl, minHeight: 52 },
});

const sizeText = StyleSheet.create({
  sm: { fontSize: 13, lineHeight: 13 },
  md: { fontSize: typography.button.fontSize, lineHeight: typography.button.lineHeight },
  lg: { fontSize: 16, lineHeight: 16 },
});

const variantStyle: Record<Variant, { container: object; text: object }> = {
  primary: {
    container: { backgroundColor: colors.saffronDark },
    text:      { color: '#FFFFFF' },
  },
  secondary: {
    container: { backgroundColor: colors.cardBg, borderWidth: 1, borderColor: colors.border },
    text:      { color: colors.charcoal },
  },
  destructive: {
    container: { backgroundColor: colors.crimson },
    text:      { color: '#FFFFFF' },
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    text:      { color: colors.saffron },
  },
};
