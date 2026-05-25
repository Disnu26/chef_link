import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { UserRole } from '@/types/database';

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export default function CreateProfileScreen() {
  const { role } = useLocalSearchParams<{ role: string }>();
  const router = useRouter();
  const { registerUser } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const usernameError =
    username.length > 0 && !USERNAME_RE.test(username)
      ? 'Letters, numbers, underscores only · 3–20 chars'
      : null;
  const passwordError =
    password.length > 0 && password.length < 6
      ? 'At least 6 characters'
      : null;
  const confirmError =
    confirmPassword.length > 0 && confirmPassword !== password
      ? 'Passwords do not match'
      : null;

  const isValid =
    displayName.trim().length >= 2 &&
    USERNAME_RE.test(username) &&
    password.length >= 6 &&
    password === confirmPassword;

  const handleCreate = async () => {
    if (!isValid) return;
    setLoading(true);
    try {
      await registerUser(
        (role || 'customer') as UserRole,
        displayName.trim(),
        username.trim().toLowerCase(),
        password,
      );
      // Auth gate in _layout.tsx picks up the session automatically and redirects
    } catch (err: unknown) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const roleLabel = role === 'chef' ? 'Chef' : 'Customer';

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity onPress={() => router.back()} style={s.back}>
            <Text style={s.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={s.header}>
            <Text style={s.title}>Create your{'\n'}profile</Text>
            <Text style={s.subtitle}>
              Joining as a <Text style={s.roleChip}>{roleLabel}</Text>
            </Text>
          </View>

          <View style={s.form}>
            <View style={s.field}>
              <Text style={s.label}>Display name</Text>
              <TextInput
                style={s.input}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="e.g. Priya Kumar"
                placeholderTextColor={colors.textMuted}
                autoFocus
                returnKeyType="next"
              />
            </View>

            <View style={s.field}>
              <Text style={s.label}>Username</Text>
              <TextInput
                style={[s.input, usernameError ? s.inputError : null]}
                value={username}
                onChangeText={(v) => setUsername(v.toLowerCase())}
                placeholder="e.g. priya_k"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
              {usernameError ? (
                <Text style={s.errorText}>{usernameError}</Text>
              ) : (
                <Text style={s.hint}>Letters, numbers, underscores · 3–20 characters</Text>
              )}
            </View>

            <View style={s.field}>
              <Text style={s.label}>Password</Text>
              <TextInput
                style={[s.input, passwordError ? s.inputError : null]}
                value={password}
                onChangeText={setPassword}
                placeholder="At least 6 characters"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                returnKeyType="next"
              />
              {passwordError && <Text style={s.errorText}>{passwordError}</Text>}
            </View>

            <View style={s.field}>
              <Text style={s.label}>Confirm password</Text>
              <TextInput
                style={[s.input, confirmError ? s.inputError : null]}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Re-enter your password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                returnKeyType="done"
                onSubmitEditing={handleCreate}
              />
              {confirmError && <Text style={s.errorText}>{confirmError}</Text>}
            </View>
          </View>

          <TouchableOpacity
            style={[s.button, (!isValid || loading) && s.buttonDisabled]}
            onPress={handleCreate}
            disabled={!isValid || loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={s.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <Text style={s.legal}>
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
  },
  back: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  backText: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.bodyMd.fontSize,
    color: colors.textSecondary,
  },
  header: { gap: spacing.sm },
  title: {
    fontFamily: 'PlayfairDisplay-Bold',
    fontSize: typography.displayLg.fontSize,
    lineHeight: typography.displayLg.lineHeight,
    color: colors.charcoal,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.bodyMd.fontSize,
    color: colors.textSecondary,
  },
  roleChip: {
    fontFamily: 'Inter-SemiBold',
    color: colors.saffron,
  },
  form: { gap: spacing.lg },
  field: { gap: spacing.sm },
  label: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: colors.charcoal,
  },
  input: {
    backgroundColor: colors.inputBg,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.base,
    fontFamily: 'Inter-Regular',
    fontSize: typography.bodyMd.fontSize,
    color: colors.charcoal,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputError: { borderColor: '#E53935' },
  errorText: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#E53935',
  },
  hint: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textMuted,
  },
  button: {
    backgroundColor: colors.saffron,
    paddingVertical: spacing.base,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.button.fontSize,
    color: '#FFFFFF',
  },
  legal: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
  },
});
