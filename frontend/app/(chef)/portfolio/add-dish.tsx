import { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useMyChefProfile } from '@/hooks/useChefs';
import { useAddDish } from '@/hooks/useDishes';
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

export default function AddDishScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: chefProfile } = useMyChefProfile(user?.id ?? null);
  const { mutateAsync: addDish, isPending } = useAddDish();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [dietType, setDietType] = useState<DietType>('veg');
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>('medium');
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const toggleCuisine = (c: string) =>
    setCuisines((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const canSubmit = name.trim().length >= 2 && Number(price) >= 10 && cuisines.length >= 1;

  const handleSubmit = async () => {
    if (!chefProfile) return;
    try {
      await addDish({
        chefId: chefProfile.id,
        name: name.trim(),
        description: description.trim() || undefined,
        imageUrl: imageUrl ?? undefined,
        cuisineTypes: cuisines,
        dietType,
        spiceLevel,
        price: Math.round(Number(price)),
      });
      Alert.alert('Dish added! 🎉', `${name} is now live on your menu.`, [
        { text: 'Add Another', onPress: () => { setName(''); setDescription(''); setPrice(''); setCuisines([]); } },
        { text: 'View Menu', onPress: () => router.back() },
      ]);
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Could not add dish.');
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={s.back}>
            <Text style={s.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={s.heading}>Add a Dish</Text>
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
              placeholder="e.g. Chicken Chettinad" placeholderTextColor={colors.textMuted} autoFocus />
          </Field>

          <Field label="Description">
            <TextInput style={[s.input, s.multiline]} value={description} onChangeText={setDescription}
              placeholder="What makes it special? Ingredients, story…"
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

          <TouchableOpacity
            style={[s.submitBtn, !canSubmit && s.submitDisabled]}
            onPress={handleSubmit}
            disabled={!canSubmit || isPending}
          >
            {isPending
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.submitText}>Add to Menu</Text>}
          </TouchableOpacity>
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
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.md, gap: spacing.md },
  back: { paddingVertical: spacing.xs },
  backText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  heading: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displaySm.fontSize, color: colors.charcoal },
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
  submitBtn: { backgroundColor: colors.saffron, paddingVertical: spacing.md, borderRadius: radius.lg, alignItems: 'center', marginTop: spacing.md },
  submitDisabled: { opacity: 0.4 },
  submitText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
});
