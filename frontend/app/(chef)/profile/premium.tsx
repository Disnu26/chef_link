import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { colors } from '@/constants/colors';
import { typography } from '@/constants/typography';

export default function PremiumScreen() {
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.center}>
        <Text style={s.emoji}>👑</Text>
        <Text style={s.title}>ChefLink Premium</Text>
        <Text style={s.sub}>Premium plans coming soon</Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 8 },
  emoji: { fontSize: 48 },
  title: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displayMd.fontSize, color: colors.charcoal },
  sub: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
});
