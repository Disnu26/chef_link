import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  ScrollView, TouchableOpacity, TextInput, Alert,
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useLocationStore } from '@/store/locationStore';
import { useNearbyChefs } from '@/hooks/useChefs';
import { useAuth } from '@/hooks/useAuth';
import { ChefCard } from '@/components/customer/ChefCard';
import { ChefCardSkeleton } from '@/components/ui/SkeletonLoader';
import { EmptyState } from '@/components/ui/EmptyState';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

const RADIUS_OPTIONS: Array<10 | 30 | 50> = [10, 30, 50];
const CUISINES = ['All', 'South Indian', 'Biryani', 'Chettinad', 'North Indian', 'Baked Goods'];

export default function HomeScreen() {
  const { profile } = useAuthStore();
  const { signOut } = useAuth();
  const { latitude, longitude, radiusKm, locationText, setLocation, setRadius, useChennaiDefault } = useLocationStore();

  const [cuisineFilter, setCuisineFilter] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const { data: chefs, isLoading, refetch } = useNearbyChefs(latitude, longitude, radiusKm, cuisineFilter);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { useChennaiDefault(); return; }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [geo] = await Location.reverseGeocodeAsync(loc.coords);
      const text = [geo.district, geo.city].filter(Boolean).join(', ') || 'Your location';
      setLocation(loc.coords.latitude, loc.coords.longitude, text);
    })();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = profile?.display_name?.split(' ')[0] || '';

  const filtered = chefs?.filter((c) =>
    search.trim() === '' ||
    c.display_name.toLowerCase().includes(search.toLowerCase()) ||
    c.specializations.some((s) => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={s.hero}>
          <View style={s.heroTop}>
            <View>
              <Text style={s.greeting}>{greeting}{firstName ? `, ${firstName}` : ''}!</Text>
              <Text style={s.tagline}>Find home chefs near you</Text>
            </View>
            <TouchableOpacity
              style={s.logoutBtn}
              onPress={() =>
                Alert.alert('Sign Out', 'Are you sure?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Sign Out', style: 'destructive', onPress: signOut },
                ])
              }
            >
              <Ionicons name="log-out-outline" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <View style={s.locationPill}>
            <Ionicons name="location" size={13} color={colors.saffron} />
            <Text style={s.locationText} numberOfLines={1}>{locationText}</Text>
          </View>
        </View>

        {/* Sticky search + filters */}
        <View style={s.stickyBar}>
          <View style={s.searchRow}>
            <Ionicons name="search-outline" size={16} color={colors.textMuted} style={s.searchIcon} />
            <TextInput
              style={s.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Search chefs or cuisine…"
              placeholderTextColor={colors.textMuted}
            />
            {search !== '' && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={16} color={colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Radius pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.pillRow}>
            {RADIUS_OPTIONS.map((r) => (
              <TouchableOpacity
                key={r}
                style={[s.pill, radiusKm === r && s.pillOn]}
                onPress={() => setRadius(r)}
              >
                <Text style={[s.pillText, radiusKm === r && s.pillTextOn]}>{r} km</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Cuisine filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.pillRow}>
            {CUISINES.map((c) => {
              const active = c === 'All' ? cuisineFilter === null : cuisineFilter === c;
              return (
                <TouchableOpacity
                  key={c}
                  style={[s.pill, active && s.pillOn]}
                  onPress={() => setCuisineFilter(c === 'All' ? null : c)}
                >
                  <Text style={[s.pillText, active && s.pillTextOn]}>{c}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Chef list */}
        <View style={s.listSection}>
          <View style={s.listHeader}>
            <Text style={s.sectionTitle}>
              {isLoading ? 'Finding chefs…' : `${filtered?.length ?? 0} chefs near you`}
            </Text>
            <TouchableOpacity
              onPress={() => refetch()}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={{ padding: 4 }}
            >
              <Ionicons name="refresh-outline" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View style={s.skeletonRow}>
              <ChefCardSkeleton />
              <ChefCardSkeleton />
              <ChefCardSkeleton />
            </View>
          ) : !filtered?.length ? (
            <EmptyState
              emoji="🍳"
              title="No chefs found"
              subtitle={latitude ? 'Try a larger radius or different cuisine' : 'Enable location to see chefs near you'}
            />
          ) : (
            <FlatList
              data={filtered}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(c) => c.id}
              contentContainerStyle={s.cardList}
              renderItem={({ item }) => <ChefCard chef={item} />}
              nestedScrollEnabled
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  hero: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.md, gap: spacing.sm },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  logoutBtn: { padding: 4, marginTop: 4, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  skeletonRow: { flexDirection: 'row', gap: spacing.sm, paddingBottom: spacing.sm },
  greeting: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displayMd.fontSize, color: colors.charcoal },
  tagline: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  locationPill: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: colors.saffronLight, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full },
  locationText: { fontFamily: 'Inter-Medium', fontSize: typography.bodySm.fontSize, color: colors.saffronDark, maxWidth: 200 },
  stickyBar: { backgroundColor: colors.cream, paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, gap: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  searchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.inputBg, borderRadius: radius.full, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border },
  searchIcon: { marginRight: 6 },
  searchInput: { flex: 1, fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.charcoal, paddingVertical: spacing.sm },
  pillRow: { gap: spacing.sm, paddingVertical: 2 },
  pill: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.full, backgroundColor: colors.cardBg, borderWidth: 1, borderColor: colors.border },
  pillOn: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  pillText: { fontFamily: 'Inter-Medium', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  pillTextOn: { color: '#fff' },
  listSection: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.xxxl },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  sectionTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal },
  cardList: { gap: spacing.sm, paddingBottom: spacing.sm },
});
