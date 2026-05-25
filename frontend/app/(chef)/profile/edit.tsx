import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useAuthStore } from '@/store/authStore';
import { useMyChefProfile, useUpdateChefProfile } from '@/hooks/useChefs';
import { ImagePickerButton } from '@/components/ui/ImagePickerButton';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

const CUISINES = [
  'South Indian', 'North Indian', 'Chettinad', 'Kerala',
  'Biryani', 'Chinese', 'Continental', 'Street Food',
  'Baked Goods', 'Desserts', 'Vegan / Plant-based', 'Jain',
];

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, profile } = useAuthStore();
  const { data: chefProfile, isLoading } = useMyChefProfile(user?.id ?? null);
  const { mutateAsync: updateProfile, isPending } = useUpdateChefProfile();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [experience, setExperience] = useState('');
  const [locationText, setLocationText] = useState('');
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name ?? '');
      setAvatarUrl(profile.avatar_url ?? null);
    }
  }, [profile]);

  useEffect(() => {
    if (chefProfile) {
      setBio(chefProfile.bio ?? '');
      setExperience(String(chefProfile.experience_years ?? ''));
      setLocationText(chefProfile.location_text ?? '');
      setSpecializations(chefProfile.specializations ?? []);
    }
  }, [chefProfile]);

  const toggleCuisine = (c: string) =>
    setSpecializations((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    );

  const handleSave = async () => {
    if (!user?.id || !chefProfile?.id) return;
    if (!displayName.trim()) {
      Alert.alert('Required', 'Name cannot be empty.');
      return;
    }
    try {
      let lat: number | null = null;
      let lng: number | null = null;
      if (locationText.trim()) {
        try {
          const results = await Location.geocodeAsync(locationText.trim() + ', Tamil Nadu, India');
          if (results.length > 0) {
            lat = results[0].latitude;
            lng = results[0].longitude;
          } else {
            Alert.alert(
              'Location not found',
              'Could not pinpoint your area on the map — try a more specific name (e.g. "Mahalakshmi Nagar, Pollachi"). Your profile will save, but customers won\'t see you in search until this is fixed.',
            );
          }
        } catch {
          // non-fatal
        }
      }

      await updateProfile({
        userId: user.id,
        chefProfileId: chefProfile.id,
        displayName: displayName.trim(),
        bio: bio.trim(),
        specializations,
        experienceYears: parseInt(experience) || 0,
        locationText: locationText.trim(),
        avatarUrl: avatarUrl ?? undefined,
        lat,
        lng,
      });
      router.back();
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Save failed. Try again.');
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
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <Text style={s.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>Edit Profile</Text>
          <TouchableOpacity
            style={[s.saveBtn, isPending && s.saveBtnDisabled]}
            onPress={handleSave}
            disabled={isPending}
          >
            {isPending
              ? <ActivityIndicator size="small" color="#fff" />
              : <Text style={s.saveText}>Save</Text>}
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          {/* Avatar */}
          <View style={s.avatarRow}>
            <ImagePickerButton
              currentUrl={avatarUrl}
              folder="cheflink/profiles"
              size={96}
              shape="circle"
              placeholder="Add Photo"
              onUploaded={setAvatarUrl}
            />
          </View>

          {/* Name */}
          <Text style={s.label}>Your name *</Text>
          <TextInput
            style={s.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="e.g. Priya Rajan"
            placeholderTextColor={colors.textMuted}
          />

          {/* Bio */}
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

          {/* Experience */}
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

          {/* Location */}
          <Text style={s.label}>Area / Neighbourhood</Text>
          <TextInput
            style={s.input}
            value={locationText}
            onChangeText={setLocationText}
            placeholder="e.g. Anna Nagar, Chennai"
            placeholderTextColor={colors.textMuted}
          />
          <Text style={s.hint}>Customers search by this area to find you.</Text>

          {/* Cuisines */}
          <Text style={s.label}>Specialisations</Text>
          <View style={s.chips}>
            {CUISINES.map((c) => {
              const on = specializations.includes(c);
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
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { paddingVertical: 4, paddingRight: spacing.sm },
  backText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  headerTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal },
  saveBtn: {
    backgroundColor: colors.saffron, borderRadius: radius.md,
    paddingVertical: 6, paddingHorizontal: spacing.md, minWidth: 56, alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
  avatarRow: { alignItems: 'center', paddingVertical: spacing.sm },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.md },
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
  hint: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary, marginTop: -8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.full, borderWidth: 1.5,
    borderColor: colors.border, backgroundColor: colors.cardBg,
  },
  chipOn: { borderColor: colors.saffron, backgroundColor: colors.saffronLight },
  chipText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  chipTextOn: { color: colors.saffronDark },
});
