import { memo } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useAuthStore } from '@/store/authStore';
import { useSavedChefs, useToggleSaveChef, type SavedChefItem } from '@/hooks/useSavedChefs';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListRowSkeleton } from '@/components/ui/SkeletonLoader';
import { StarRating } from '@/components/ui/StarRating';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

export default function SavedChefsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: savedChefs, isLoading } = useSavedChefs(user?.id ?? null);
  const { mutate: toggleSave } = useToggleSaveChef();

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.back}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={s.title}>Saved Chefs</Text>
        <View style={{ width: 22 }} />
      </View>

      {isLoading ? (
        <View style={s.skeletonList}>
          <ListRowSkeleton /><ListRowSkeleton /><ListRowSkeleton />
          <ListRowSkeleton /><ListRowSkeleton />
        </View>
      ) : (
        <FlatList
          data={savedChefs}
          keyExtractor={(item) => item.savedId}
          contentContainerStyle={s.list}
          ListEmptyComponent={
            <EmptyState emoji="🤍" title="No saved chefs yet" subtitle="Tap the heart on a chef's profile to save them here" />
          }
          renderItem={({ item }) => (
            <SavedChefCard
              item={item}
              onPress={() => router.push(`/(customer)/chef/${item.userId}`)}
              onUnsave={() => {
                if (!user?.id) return;
                toggleSave({ customerId: user.id, chefId: item.chefProfileId, isSaved: true });
              }}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const SavedChefCard = memo(function SavedChefCard({
  item,
  onPress,
  onUnsave,
}: {
  item: SavedChefItem;
  onPress: () => void;
  onUnsave: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [s.card, pressed && { opacity: 0.88 }]}
      onPress={onPress}
    >
      {item.avatarUrl ? (
        <Image source={{ uri: item.avatarUrl }} style={s.avatar} contentFit="cover" />
      ) : (
        <View style={[s.avatar, s.avatarPlaceholder]}>
          <Text style={s.avatarInitial}>{item.displayName.charAt(0).toUpperCase()}</Text>
        </View>
      )}
      <View style={s.info}>
        <Text style={s.name}>{item.displayName}</Text>
        <StarRating rating={item.averageRating} size={13} />
        {item.locationText ? (
          <View style={s.locationRow}>
            <Ionicons name="location-outline" size={12} color={colors.textSecondary} />
            <Text style={s.locationText}>{item.locationText}</Text>
          </View>
        ) : null}
        {item.specializations.length > 0 && (
          <Text style={s.specializations} numberOfLines={1}>
            {item.specializations.slice(0, 3).join(' · ')}
          </Text>
        )}
      </View>
      <TouchableOpacity
        onPress={onUnsave}
        style={s.heartBtn}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Ionicons name="heart" size={22} color={colors.crimson} />
      </TouchableOpacity>
    </Pressable>
  );
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  back: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  skeletonList: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, gap: spacing.sm },
  title: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displaySm.fontSize, color: colors.charcoal },
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.sm },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.cardBg, borderRadius: radius.lg,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  avatar: { width: 56, height: 56, borderRadius: 28, overflow: 'hidden' },
  avatarPlaceholder: { backgroundColor: colors.saffronLight, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontFamily: 'Inter-SemiBold', fontSize: 22, color: colors.saffronDark },
  info: { flex: 1, gap: 3 },
  name: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: colors.charcoal },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  locationText: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.textSecondary },
  specializations: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.textMuted },
  heartBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
