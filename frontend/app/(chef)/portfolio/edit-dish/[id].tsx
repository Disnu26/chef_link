import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useMyChefProfile } from '@/hooks/useChefs';
import { useDish, useUpdateDish } from '@/hooks/useDishes';
import { ImagePickerButton } from '@/components/ui/ImagePickerButton';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { DietType, SpiceLevel } from '@/types/database';

const DIET_OPTIONS: { value: DietType; label: string; color: string }[] = [
  { value: 'veg', label: '🟢 Veg', color: colors.forest },
  { value: 'non_veg', label: '🔴 Non-Veg', color: colors.crimson },
  { value: 'vegan', label: '🌿 Vegan', color: colors.forest },
  { value: 'jain', label: '⚪ Jain', color: colors.textSecondary },
];

const SPICE_OPTIONS: { value: SpiceLevel; label: string }[] = [
  { value: 'mild', label: '🌶️ Mild' },
  { value: 'medium', label: '🌶️🌶️ Medium' },
  { value: 'hot', label: '🌶️🌶️🌶️ Hot' },
];

const CUISINE_TAGS = [
  'South Indian', 'North Indian', 'Chettinad', 'Kerala', 'Biryani',
  'Chinese', 'Continental', 'Street Food', 'Baked Goods', 'Desserts',
];

export default function EditDishScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const { data: chefProfile } = useMyChefProfile(user?.id ?? null);
  const { data: dish, isLoading } = useDish(id ?? null);
  const { mutateAsync: updateDish, isPending } = useUpdateDish();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [dietType, setDietType] = useState<DietType>('veg');
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>('medium');
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (dish) {
      setName(dish.name ?? '');
      setDescription(dish.description ?? '');
      setPrice(String(dish.price ?? ''));
      setDietType(dish.diet_type ?? 'veg');
      setSpiceLevel(dish.spice_level ?? 'medium');
      setCuisines(dish.cuisine_types ?? []);
      setImageUrl(dish.image_url ?? null);
    }
  }, [dish]);

  const toggleCuisine = (c: string) =>
    setCuisines((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const canSubmit = name.trim().length >= 2 && Number(price) >= 10 && cuisines.length >= 1;

  const handleSave = async () => {
    if (!id || !chefProfile) return;
    try {
      await updateDish({
        dishId: id,
        chefId: chefProfile.id,
        name: name.trim(),
        description: description.trim() || undefined,
        imageUrl: imageUrl ?? null,
        cuisineTypes: cuisines,
        dietType,
        spiceLevel,
        price: Math.round(Number(price)),
      });
      router.back();
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Could not save changes.');
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={s.safe}>
        <ActivityIndicator style={{ flex: 1 }} color={colors.saffron} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={s.back}>
            <Text style={s.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={s.heading}>Edit Dish</Text>
          <TouchableOpacity
            style={[s.saveBtn, (!canSubmit || isPending) && s.saveBtnDisabled]}
            onPress={handleSave}
            disabled={!canSubmit || isPending}
          >
            {isPending
              ? <ActivityIndicator size="small" color="#fff" />
              : <Text style={s.saveText}>Save</Text>}
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <Field label="Dish photo">
            <ImagePickerButton
              currentUrl={imageUrl}
              folder="cheflink/dishes"
              size={120}
              shape="square"
              placeholder="Add Photo"
              onUploaded={setImageUrl}
            />
          </Field>

          <Field label="Dish name *">
            <TextInput style={s.input} value={name} onChangeText={setName}
              placeholder="e.g. Chicken Chettinad" placeholderTextColor={colors.textMuted} />
          </Field>

          <Field label="Description">
            <TextInput style={[s.input, s.multiline]} value={description} onChangeText={setDescription}
              placeholder="What makes it special?"
              placeholderTextColor={colors.textMuted} multiline numberOfLines={3} />
          </Field>

          <Field label="Price (₹) *">
            <TextInput style={s.input} value={price} onChangeText={setPrice}
              placeholder="e.g. 350" placeholderTextColor={colors.textMuted} keyboardType="number-pad" />
          </Field>

          <Field label="Diet type *">
            <View style={s.optRow}>
              {DIET_OPTIONS.map((o) => (
                <TouchableOpacity
                  key={o.value}
                  style={[s.optChip, dietType === o.value && { borderColor: o.color, backgroundColor: o.color + '15' }]}
                  onPress={() => setDietType(o.value)}
                >
                  <Text style={[s.optText, dietType === o.value && { color: o.color }]}>{o.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Field>

          <Field label="Spice level *">
            <View style={s.optRow}>
              {SPICE_OPTIONS.map((o) => (
                <TouchableOpacity
                  key={o.value}
                  style={[s.optChip, spiceLevel === o.value && s.optChipOn]}
                  onPress={() => setSpiceLevel(o.value)}
                >
                  <Text style={[s.optText, spiceLevel === o.value && s.optTextOn]}>{o.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Field>

          <Field label="Cuisine tags * (pick at least one)">
            <View style={s.chips}>
              {CUISINE_TAGS.map((c) => {
                const on = cuisines.includes(c);
                return (
                  <TouchableOpacity key={c} style={[s.chip, on && s.chipOn]} onPress={() => toggleCuisine(c)}>
                    <Text style={[s.chipText, on && s.chipTextOn]}>{c}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Field>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.md,
  },
  back: { paddingVertical: spacing.xs },
  backText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  heading: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displaySm.fontSize, color: colors.charcoal },
  saveBtn: {
    backgroundColor: colors.saffron, borderRadius: radius.md,
    paddingVertical: 6, paddingHorizontal: spacing.md, minWidth: 56, alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.4 },
  saveText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.md },
  field: { gap: 6 },
  label: { fontFamily: 'Inter-Medium', fontSize: typography.headingSm.fontSize, color: colors.charcoal },
  input: {
    backgroundColor: colors.inputBg, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    fontFamily: 'Inter-Regular', fontSize: typography.bodyLg.fontSize, color: colors.charcoal,
    borderWidth: 1, borderColor: colors.border,
  },
  multiline: { height: 88, textAlignVertical: 'top' },
  optRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  optChip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.cardBg },
  optChipOn: { borderColor: colors.saffron, backgroundColor: colors.saffronLight },
  optText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  optTextOn: { color: colors.saffronDark },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.cardBg },
  chipOn: { borderColor: colors.saffron, backgroundColor: colors.saffronLight },
  chipText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  chipTextOn: { color: colors.saffronDark },
});
