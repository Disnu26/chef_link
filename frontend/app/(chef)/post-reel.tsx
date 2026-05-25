import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { colors } from '@/constants/colors';
import { typography } from '@/constants/typography';

export default function PostReelScreen() {
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.center}>
        <Text style={s.emoji}>🎥</Text>
        <Text style={s.title}>Post a Reel</Text>
        <Text style={s.sub}>Video upload coming soon</Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.charcoal },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 8 },
  emoji: { fontSize: 48 },
  title: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displayMd.fontSize, color: '#fff' },
  sub: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textMuted },
});
