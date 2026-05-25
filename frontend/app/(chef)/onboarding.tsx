import { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  SafeAreaView, ScrollView, KeyboardAvoidingView, Platform,
  ActivityIndicator, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useAuthStore } from '@/store/authStore';
import { useCreateChefProfile } from '@/hooks/useChefs';
import { StepIndicator } from '@/components/chef/StepIndicator';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

const CUISINES = [
  'South Indian', 'North Indian', 'Chettinad', 'Kerala',
  'Biryani', 'Chinese', 'Continental', 'Street Food',
  'Baked Goods', 'Desserts', 'Vegan / Plant-based', 'Jain',
];

const TOTAL_STEPS = 3;

export default function ChefOnboardingScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { mutateAsync: createProfile, isPending } = useCreateChefProfile();

  const [step, setStep] = useState(0);

  // Step 0 fields
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [experience, setExperience] = useState('');

  // Step 1 fields
  const [selected, setSelected] = useState<string[]>([]);

  // Step 2 fields
  const [locationText, setLocationText] = useState('');

  const toggleCuisine = (c: string) =>
    setSelected((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const canAdvance = () => {
    if (step === 0) return displayName.trim().length >= 2;
    if (step === 1) return selected.length >= 1;
    if (step === 2) return locationText.trim().length >= 2;
    return false;
  };

  const handleNext = async () => {
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
      return;
    }
    // Final step — geocode location text then create profile
    if (!user?.id) return;
    try {
      let lat: number | null = null;
      let lng: number | null = null;
      try {
        const results = await Location.geocodeAsync(locationText.trim() + ', Tamil Nadu, India');
        if (results.length > 0) {
          lat = results[0].latitude;
          lng = results[0].longitude;
        }
      } catch {
        // geocoding failure is non-fatal — chef still gets created, just won't appear in proximity search
      }

      await createProfile({
        userId: user.id,
        displayName: displayName.trim(),
        bio: bio.trim(),
        specializations: selected,
        experienceYears: parseInt(experience) || 0,
        locationText: locationText.trim(),
        lat,
        lng,
      });
      router.replace('/(chef)/dashboard');
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Setup failed. Try again.');
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.topBar}>
          <StepIndicator total={TOTAL_STEPS} current={step} />
          <Text style={s.stepLabel}>Step {step + 1} of {TOTAL_STEPS}</Text>
        </View>

        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          {step === 0 && (
            <View style={s.section}>
              <Text style={s.title}>Tell us about yourself</Text>
              <Text style={s.subtitle}>This is what customers will see on your profile.</Text>

              <Text style={s.label}>Your name *</Text>
              <TextInput
                style={s.input}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="e.g. Priya Rajan"
                placeholderTextColor={colors.textMuted}
                autoFocus
              />

              <Text style={s.label}>Bio</Text>
              <TextInput
                style={[s.input, s.multiline]}
                value={bio}
                onChangeText={setBio}
                placeholder="Share your story — training, passion, specialty…"
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={4}
              />

              <Text style={s.label}>Years of experience</Text>
              <TextInput
                style={s.input}
                value={experience}
                onChangeText={setExperience}
                placeholder="e.g. 5"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>
          )}

          {step === 1 && (
            <View style={s.section}>
              <Text style={s.title}>What do you cook?</Text>
              <Text style={s.subtitle}>Pick at least one cuisine you specialise in.</Text>
              <View style={s.chips}>
                {CUISINES.map((c) => {
                  const on = selected.includes(c);
                  return (
                    <TouchableOpacity
                      key={c}
                      style={[s.chip, on && s.chipOn]}
                      onPress={() => toggleCuisine(c)}
                    >
                      <Text style={[s.chipText, on && s.chipTextOn]}>{c}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={s.section}>
              <Text style={s.title}>Where do you cook?</Text>
              <Text style={s.subtitle}>Customers use this to find you. Be specific.</Text>

              <Text style={s.label}>Area / Neighbourhood *</Text>
              <TextInput
                style={s.input}
                value={locationText}
                onChangeText={setLocationText}
                placeholder="e.g. Anna Nagar, Chennai"
                placeholderTextColor={colors.textMuted}
                autoFocus
              />
              <Text style={s.hint}>
                💡 You can set your exact GPS location from your profile later for better discovery.
              </Text>
            </View>
          )}
        </ScrollView>

        <View style={s.footer}>
          {step > 0 && (
            <TouchableOpacity style={s.backBtn} onPress={() => setStep((s) => s - 1)}>
              <Text style={s.backText}>← Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[s.nextBtn, !canAdvance() && s.nextDisabled]}
            onPress={handleNext}
            disabled={!canAdvance() || isPending}
          >
            {isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={s.nextText}>{step === TOTAL_STEPS - 1 ? 'Start Cooking 🎉' : 'Next'}</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  topBar: { alignItems: 'center', paddingTop: spacing.xl, paddingBottom: spacing.md, gap: 6 },
  stepLabel: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textMuted },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl },
  section: { gap: spacing.md },
  title: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displayMd.fontSize, lineHeight: typography.displayMd.lineHeight, color: colors.charcoal },
  subtitle: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary, marginBottom: spacing.sm },
  label: { fontFamily: 'Inter-Medium', fontSize: typography.headingSm.fontSize, color: colors.charcoal, marginBottom: -6 },
  input: {
    backgroundColor: colors.inputBg,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontFamily: 'Inter-Regular',
    fontSize: typography.bodyLg.fontSize,
    color: colors.charcoal,
    borderWidth: 1,
    borderColor: colors.border,
  },
  multiline: { height: 100, textAlignVertical: 'top' },
  hint: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.cardBg,
  },
  chipOn: { borderColor: colors.saffron, backgroundColor: colors.saffronLight },
  chipText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  chipTextOn: { color: colors.saffronDark },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
    paddingTop: spacing.md,
  },
  backBtn: { paddingVertical: spacing.md, paddingHorizontal: spacing.md, justifyContent: 'center' },
  backText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  nextBtn: {
    flex: 1,
    backgroundColor: colors.saffron,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  nextDisabled: { opacity: 0.4 },
  nextText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
});
