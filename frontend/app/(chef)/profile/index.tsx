import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import { useAuth } from '@/hooks/useAuth';

export default function ChefProfileScreen() {
  const router = useRouter();
  const { profile, signOut, switchRole } = useAuth();
  const [switching, setSwitching] = useState(false);

  const handleSwitch = () => {
    Alert.alert(
      'Switch to Customer Mode',
      'You\'ll be taken to the customer home. Your chef profile stays intact.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Switch',
          onPress: async () => {
            setSwitching(true);
            try { await switchRole(); }
            catch { Alert.alert('Error', 'Could not switch role. Try again.'); }
            finally { setSwitching(false); }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <Text style={s.emoji}>👨‍🍳</Text>
        <Text style={s.title}>{profile?.display_name || 'Chef'}</Text>
        <Text style={s.phone}>{profile?.phone ?? ''}</Text>

        <TouchableOpacity style={s.editBtn} onPress={() => router.push('/(chef)/profile/edit')}>
          <Ionicons name="pencil-outline" size={18} color={colors.charcoal} />
          <Text style={s.editText}>Edit Profile</Text>
        </TouchableOpacity>

        <View style={s.divider} />

        <TouchableOpacity style={s.switchBtn} onPress={handleSwitch} disabled={switching}>
          {switching
            ? <ActivityIndicator size="small" color={colors.saffron} />
            : <>
                <Ionicons name="swap-horizontal-outline" size={18} color={colors.saffron} />
                <Text style={s.switchText}>Switch to Customer Mode</Text>
              </>}
        </TouchableOpacity>

        <TouchableOpacity
          style={s.signOutBtn}
          onPress={() =>
            Alert.alert('Sign Out', 'Are you sure?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign Out', style: 'destructive', onPress: signOut },
            ])
          }
        >
          <Ionicons name="log-out-outline" size={18} color={colors.crimson} />
          <Text style={s.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
  emoji: { fontSize: 56 },
  title: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displayMd.fontSize, color: colors.charcoal, textAlign: 'center' },
  phone: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  divider: { width: '100%', height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  switchBtn: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    width: '100%', borderWidth: 1, borderColor: colors.saffron,
    borderRadius: radius.lg, paddingVertical: spacing.base, paddingHorizontal: spacing.xl,
    justifyContent: 'center',
  },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    width: '100%', borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.lg, paddingVertical: spacing.base, paddingHorizontal: spacing.xl,
    justifyContent: 'center', backgroundColor: colors.cardBg,
  },
  editText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: colors.charcoal },
  switchText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: colors.saffron },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    width: '100%', borderWidth: 1, borderColor: colors.crimsonLight,
    borderRadius: radius.lg, paddingVertical: spacing.base, paddingHorizontal: spacing.xl,
    justifyContent: 'center', backgroundColor: colors.crimsonLight,
  },
  signOutText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: colors.crimson },
});
