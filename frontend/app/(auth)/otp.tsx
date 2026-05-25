import { useState, useRef } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
const OTP_LENGTH = 6;

export default function OtpScreen() {
  const router = useRouter();
  const { phone, role } = useLocalSearchParams<{ phone: string; role: string }>();
  const { verifyOtp, signInWithPhone } = useAuth();
  const { setProfile } = useAuthStore();

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const handleVerify = async () => {
    if (otp.length !== OTP_LENGTH) return;
    setLoading(true);
    try {
      const { session } = await verifyOtp(phone, otp);
      if (!session) throw new Error('Verification failed');

      const userId = session.user.id;
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (existingProfile) {
        setProfile(existingProfile);
      } else {
        router.replace({
          pathname: '/(auth)/create-profile',
          params: { role: role ?? 'customer', userId },
        });
      }
    } catch (err: unknown) {
      setOtp('');
      Alert.alert('Invalid OTP', err instanceof Error ? err.message : 'Please check the code and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    try {
      await signInWithPhone(phone);
      Alert.alert('Sent!', 'A new OTP has been sent to your number.');
    } catch {
      Alert.alert('Error', 'Could not resend OTP. Please wait a moment and try again.');
    } finally {
      setResendLoading(false);
    }
  };

  const displayPhone = phone.replace('+91', '');

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Enter the code</Text>
            <Text style={styles.subtitle}>
              We sent a 6-digit code to{'\n'}
              <Text style={styles.phone}>+91 {displayPhone}</Text>
            </Text>
          </View>

          <TouchableOpacity
            style={styles.otpContainer}
            onPress={() => inputRef.current?.focus()}
            activeOpacity={1}
          >
            {Array.from({ length: OTP_LENGTH }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.otpBox,
                  i === otp.length && styles.otpBoxActive,
                  i < otp.length && styles.otpBoxFilled,
                ]}
              >
                <Text style={styles.otpChar}>{otp[i] ?? ''}</Text>
              </View>
            ))}
            <TextInput
              ref={inputRef}
              value={otp}
              onChangeText={(v) => setOtp(v.replace(/\D/g, '').slice(0, OTP_LENGTH))}
              keyboardType="number-pad"
              maxLength={OTP_LENGTH}
              autoFocus
              style={styles.hiddenInput}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, (otp.length !== OTP_LENGTH || loading) && styles.buttonDisabled]}
            onPress={handleVerify}
            disabled={otp.length !== OTP_LENGTH || loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Verify & Continue</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={handleResend} disabled={resendLoading} style={styles.resend}>
            {resendLoading ? (
              <ActivityIndicator size="small" color={colors.saffron} />
            ) : (
              <Text style={styles.resendText}>Didn't receive it? <Text style={styles.resendLink}>Resend OTP</Text></Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  flex: {
    flex: 1,
  },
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
  header: {
    gap: spacing.sm,
    marginTop: spacing.md,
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
  phone: {
    fontFamily: 'Inter-SemiBold',
    color: colors.charcoal,
  },
  otpContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  otpBox: {
    width: 44,
    height: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxActive: {
    borderColor: colors.saffron,
    backgroundColor: colors.saffronLight,
  },
  otpBoxFilled: {
    borderColor: colors.charcoal,
  },
  otpChar: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 22,
    color: colors.charcoal,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  button: {
    backgroundColor: colors.saffron,
    paddingVertical: spacing.base,
    borderRadius: radius.lg,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.button.fontSize,
    color: '#FFFFFF',
  },
  resend: {
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  resendText: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.bodyMd.fontSize,
    color: colors.textSecondary,
  },
  resendLink: {
    fontFamily: 'Inter-SemiBold',
    color: colors.saffron,
  },
});
