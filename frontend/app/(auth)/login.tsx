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
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

export default function LoginScreen() {
  const router = useRouter();
  const { signInWithUsername } = useAuth();
  const { setProfile } = useAuthStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const isValid = username.trim().length >= 3 && password.length >= 6;

  const handleLogin = async () => {
    if (!isValid) return;
    setLoading(true);
    try {
      const { session } = await signInWithUsername(username.trim().toLowerCase(), password);
      if (!session) throw new Error('Login failed. Please try again.');

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (prof) setProfile(prof);
    } catch (err: unknown) {
      Alert.alert(
        'Login failed',
        err instanceof Error ? err.message : 'Wrong username or password.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.container}>
          <TouchableOpacity onPress={() => router.back()} style={s.back}>
            <Text style={s.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={s.header}>
            <Text style={s.title}>Welcome back</Text>
            <Text style={s.subtitle}>Sign in with your username and password.</Text>
          </View>

          <View style={s.form}>
            <View style={s.field}>
              <Text style={s.label}>Username</Text>
              <TextInput
                style={s.input}
                value={username}
                onChangeText={(v) => setUsername(v.toLowerCase())}
                placeholder="e.g. priya_k"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
                returnKeyType="next"
              />
            </View>

            <View style={s.field}>
              <Text style={s.label}>Password</Text>
              <TextInput
                style={s.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Your password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[s.button, (!isValid || loading) && s.buttonDisabled]}
            onPress={handleLogin}
            disabled={!isValid || loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={s.buttonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={s.switchLink}
            onPress={() => router.push('/(auth)/role-select')}
            activeOpacity={0.7}
          >
            <Text style={s.switchText}>
              New to ChefLink? <Text style={s.switchHighlight}>Create an account</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  container: {
    flex: 1,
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
  header: { gap: spacing.sm, marginTop: spacing.md },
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
  switchLink: {
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  switchText: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.bodyMd.fontSize,
    color: colors.textSecondary,
  },
  switchHighlight: {
    fontFamily: 'Inter-SemiBold',
    color: colors.saffron,
  },
});
