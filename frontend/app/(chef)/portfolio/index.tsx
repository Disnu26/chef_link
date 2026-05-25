import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useMyChefProfile } from '@/hooks/useChefs';
import { useMyDishes, useToggleDishAvailability } from '@/hooks/useDishes';
import { DishGridCard } from '@/components/chef/DishGridCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { DishGridSkeleton } from '@/components/ui/SkeletonLoader';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

export default function PortfolioScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: chefProfile } = useMyChefProfile(user?.id ?? null);
  const { data: dishes, isLoading } = useMyDishes(chefProfile?.id ?? null);
  const { mutate: toggleAvailability } = useToggleDishAvailability();

  const handleToggle = (dishId: string, isAvailable: boolean) => {
    if (!chefProfile) return;
    toggleAvailability({ dishId, isAvailable, chefId: chefProfile.id });
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>My Menu</Text>
        <TouchableOpacity style={s.addBtn} onPress={() => router.push('/(chef)/portfolio/add-dish')}>
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={s.addText}>Add Dish</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={s.skeletonWrap}>
          <DishGridSkeleton />
        </View>
      ) : !dishes?.length ? (
        <EmptyState
          emoji="🍽️"
          title="No dishes yet"
          subtitle="Add your first dish to start getting orders"
        />
      ) : (
        <FlatList
          data={dishes}
          numColumns={2}
          keyExtractor={(d) => d.id}
          contentContainerStyle={s.list}
          columnWrapperStyle={s.row}
          renderItem={({ item }) => (
            <DishGridCard
              dish={item}
              onToggle={handleToggle}
              onEdit={(id) => router.push({ pathname: '/(chef)/portfolio/edit-dish/[id]', params: { id } })}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.md,
  },
  title: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displayMd.fontSize, color: colors.charcoal },
  skeletonWrap: { padding: spacing.xl, gap: spacing.sm },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.saffronDark, paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.full, minHeight: 36,
  },
  addText: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodyMd.fontSize, color: '#fff' },
  list: { padding: spacing.xl, paddingTop: spacing.sm },
  row: { justifyContent: 'space-between', marginBottom: spacing.sm },
});
