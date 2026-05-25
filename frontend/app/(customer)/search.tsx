import { useState, useRef, memo } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView,
  FlatList, TouchableOpacity, Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAllChefs } from '@/hooks/useChefs';
import type { SearchableChef } from '@/hooks/useChefs';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListRowSkeleton } from '@/components/ui/SkeletonLoader';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

const CUISINES = ['South Indian', 'Biryani', 'Chettinad', 'North Indian', 'Baked Goods', 'Vegan / Plant-based', 'Kerala', 'Desserts'];

export default function SearchScreen() {
  const router = useRouter();
  const { data: allChefs, isLoading } = useAllChefs();
  const [query, setQuery] = useState('');
  const [cuisine, setCuisine] = useState<string | null>(null);
  const inputRef = useRef<TextInput>(null);

  const q = query.trim().toLowerCase();

  const results = (allChefs ?? []).filter((c) => {
    const matchesCuisine = !cuisine || c.specializations.includes(cuisine);
    if (!matchesCuisine) return false;
    if (!q) return true;
    return (
      c.display_name.toLowerCase().includes(q) ||
      c.specializations.some((s) => s.toLowerCase().includes(q)) ||
      c.location_text.toLowerCase().includes(q) ||
      c.bio.toLowerCase().includes(q)
    );
  });

  return (
    <SafeAreaView style={s.safe}>
      {/* Search bar */}
      <View style={s.topBar}>
        <View style={s.searchRow}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            ref={inputRef}
            style={s.input}
            value={query}
            onChangeText={setQuery}
            placeholder="Chef name, cuisine, area…"
            placeholderTextColor={colors.textMuted}
            autoFocus
            returnKeyType="search"
          />
          {query !== '' && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Cuisine chips */}
        <View style={s.chipWrap}>
          <TouchableOpacity
            style={[s.chip, cuisine === null && s.chipOn]}
            onPress={() => setCuisine(null)}
          >
            <Text style={[s.chipText, cuisine === null && s.chipTextOn]}>All</Text>
          </TouchableOpacity>
          {CUISINES.map((c) => (
            <TouchableOpacity
              key={c}
              style={[s.chip, cuisine === c && s.chipOn]}
              onPress={() => setCuisine(cuisine === c ? null : c)}
            >
              <Text style={[s.chipText, cuisine === c && s.chipTextOn]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <View style={s.skeletonList}>
          <ListRowSkeleton /><ListRowSkeleton /><ListRowSkeleton />
          <ListRowSkeleton /><ListRowSkeleton />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(c) => c.id}
          contentContainerStyle={s.list}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <Text style={s.resultCount}>
              {q || cuisine
                ? `${results.length} result${results.length !== 1 ? 's' : ''}`
                : `${results.length} chef${results.length !== 1 ? 's' : ''} on ChefLink`}
            </Text>
          }
          ListEmptyComponent={
            <EmptyState
              emoji="🔍"
              title="No chefs found"
              subtitle="Try a different name, cuisine or area"
            />
          }
          renderItem={({ item }) => (
            <ChefRow chef={item} onPress={() => router.push(`/(customer)/chef/${item.user_id}`)} />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const ChefRow = memo(function ChefRow({ chef, onPress }: { chef: SearchableChef; onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [s.card, pressed && { opacity: 0.88 }]}
      onPress={onPress}
    >
      <Avatar uri={chef.avatar_url} name={chef.display_name} size={52} />
      <View style={s.cardBody}>
        <View style={s.cardTop}>
          <Text style={s.name} numberOfLines={1}>{chef.display_name}</Text>
          <Badge level={chef.badge_level as any} size="sm" />
        </View>
        <View style={s.ratingRow}>
          <StarRating rating={chef.average_rating} size={12} />
          <Text style={s.ratingText}>{chef.average_rating.toFixed(1)} · {chef.total_reviews} reviews</Text>
        </View>
        {chef.location_text ? (
          <View style={s.locationRow}>
            <Ionicons name="location-outline" size={11} color={colors.textMuted} />
            <Text style={s.locationText} numberOfLines={1}>{chef.location_text}</Text>
          </View>
        ) : null}
        {chef.specializations.length > 0 && (
          <Text style={s.specs} numberOfLines={1}>{chef.specializations.join(' · ')}</Text>
        )}
      </View>
    </Pressable>
  );
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  topBar: {
    backgroundColor: colors.cream, paddingHorizontal: spacing.xl,
    paddingTop: spacing.md, paddingBottom: spacing.sm, gap: spacing.sm,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.inputBg, borderRadius: radius.full,
    paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  input: {
    flex: 1, fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize,
    color: colors.charcoal, paddingVertical: spacing.sm,
  },
  skeletonList: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, gap: spacing.sm },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.full,
    backgroundColor: colors.cardBg, borderWidth: 1, borderColor: colors.border,
  },
  chipOn: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  chipText: { fontFamily: 'Inter-Medium', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  chipTextOn: { color: '#fff' },
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.xxxl },
  resultCount: {
    fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize,
    color: colors.textMuted, marginBottom: spacing.sm,
  },
  card: {
    flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start',
    backgroundColor: colors.cardBg, borderRadius: radius.lg,
    padding: spacing.md, marginBottom: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  cardBody: { flex: 1, gap: 3 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'space-between' },
  name: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal, flex: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.textSecondary },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  locationText: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.textMuted, flex: 1 },
  specs: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.saffronDark },
});
