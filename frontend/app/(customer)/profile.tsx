import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import { useAuth } from '@/hooks/useAuth';

export default function CustomerProfileScreen() {
  const router = useRouter();
  const { profile, signOut, switchRole } = useAuth();
  const [switching, setSwitching] = useState(false);

  const handleSwitch = () => {
    Alert.alert(
      'Switch to Chef Mode',
      'You\'ll be taken to your chef dashboard. Your orders and saved chefs stay intact.',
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
        <Text style={s.emoji}>👤</Text>
        <Text style={s.title}>{profile?.display_name || 'My Profile'}</Text>
        <Text style={s.phone}>{profile?.phone ?? ''}</Text>

        <View style={s.divider} />

        <TouchableOpacity style={s.menuRow} onPress={() => router.push('/(customer)/saved-chefs')}>
          <Ionicons name="heart-outline" size={18} color={colors.crimson} />
          <Text style={s.menuText}>Saved Chefs</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={s.divider} />

        <TouchableOpacity style={s.switchBtn} onPress={handleSwitch} disabled={switching}>
          {switching
            ? <ActivityIndicator size="small" color={colors.saffron} />
            : <>
                <Ionicons name="swap-horizontal-outline" size={18} color={colors.saffron} />
                <Text style={s.switchText}>Switch to Chef Mode</Text>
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
  menuRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    width: '100%', paddingVertical: spacing.base,
  },
  menuText: { flex: 1, fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  switchBtn: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    width: '100%', borderWidth: 1, borderColor: colors.saffron,
    borderRadius: radius.lg, paddingVertical: spacing.base, paddingHorizontal: spacing.xl,
    justifyContent: 'center',
  },
  switchText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: colors.saffron },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    width: '100%', borderWidth: 1, borderColor: colors.crimsonLight,
    borderRadius: radius.lg, paddingVertical: spacing.base, paddingHorizontal: spacing.xl,
    justifyContent: 'center', backgroundColor: colors.crimsonLight,
  },
  signOutText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: colors.crimson },
});
