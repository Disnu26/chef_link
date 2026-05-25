import { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  ViewToken,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: "Discover Chennai's Finest Chefs",
    subtitle: 'Home-cooked meals, catering orders, and culinary experiences — all in one place.',
    emoji: '🍲',
    bg: colors.cream,
  },
  {
    id: '2',
    title: 'Order from the Heart',
    subtitle: 'Advance-book authentic dishes made by passionate chefs near you.',
    emoji: '👨‍🍳',
    bg: '#FFF0E0',
  },
  {
    id: '3',
    title: 'Chefs: Grow Your Brand',
    subtitle: 'Post reels, manage orders, and earn — your culinary career starts here.',
    emoji: '⭐',
    bg: '#F0FFF8',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams<{ role: string }>();
  const flatListRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index ?? 0);
    }
  });

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1 });
    } else {
      router.push({ pathname: '/(auth)/phone', params: { role } });
    }
  };

  return (
    <View style={s.container}>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={onViewableItemsChanged.current}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <View style={[s.slide, { width, backgroundColor: item.bg }]}>
            <Text style={s.emoji}>{item.emoji}</Text>
            <Text style={s.title}>{item.title}</Text>
            <Text style={s.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      <View style={s.footer}>
        <View style={s.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[s.dot, i === activeIndex && s.dotActive]} />
          ))}
        </View>

        <TouchableOpacity style={s.button} onPress={handleNext} activeOpacity={0.85}>
          <Text style={s.buttonText}>
            {activeIndex < SLIDES.length - 1 ? 'Next' : 'Continue'}
          </Text>
        </TouchableOpacity>

        {activeIndex < SLIDES.length - 1 && (
          <TouchableOpacity
            onPress={() => router.push({ pathname: '/(auth)/phone', params: { role } })}
            style={s.skip}
          >
            <Text style={s.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxxl * 2,
  },
  emoji: { fontSize: 80, marginBottom: spacing.xl },
  title: {
    fontFamily: 'PlayfairDisplay-Bold',
    fontSize: typography.displaySm.fontSize,
    lineHeight: typography.displaySm.lineHeight,
    color: colors.charcoal,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: typography.bodyMd.fontSize,
    lineHeight: typography.bodyMd.lineHeight,
    color: 'rgba(28, 28, 30, 0.60)',
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
    alignItems: 'center',
    gap: spacing.md,
  },
  dots: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.charcoal + '30' },
  dotActive: { width: 24, backgroundColor: colors.saffron },
  button: {
    width: '100%',
    backgroundColor: colors.saffron,
    paddingVertical: spacing.base,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  buttonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.button.fontSize,
    color: '#FFFFFF',
  },
  skip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md },
  skipText: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: 'rgba(28, 28, 30, 0.48)',
  },
});
