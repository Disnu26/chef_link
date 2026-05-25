import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Switch, ActivityIndicator, Alert,
} from 'react-native';
import { ListRowSkeleton } from '@/components/ui/SkeletonLoader';
import { useAuthStore } from '@/store/authStore';
import { useMyChefProfile } from '@/hooks/useChefs';
import { useAvailability, useSaveAvailability } from '@/hooks/useAvailability';
import type { DayAvailability } from '@/hooks/useAvailability';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_FULL   = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function ScheduleScreen() {
  const { user } = useAuthStore();
  const { data: chefProfile } = useMyChefProfile(user?.id ?? null);
  const { data: saved, isLoading } = useAvailability(chefProfile?.id ?? null);
  const { mutateAsync: saveAvailability, isPending } = useSaveAvailability();

  const [days, setDays] = useState<DayAvailability[]>([]);

  useEffect(() => {
    if (saved) setDays(saved);
  }, [saved]);

  const update = (index: number, patch: Partial<DayAvailability>) =>
    setDays((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));

  const handleSave = async () => {
    if (!chefProfile?.id || days.length === 0) return;
    try {
      await saveAvailability(days);
      Alert.alert('Saved', 'Your availability has been updated.');
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Could not save. Try again.');
    }
  };

  const today = new Date().getDay();

  if (isLoading || days.length === 0) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.skeletonWrap}>
          <ListRowSkeleton /><ListRowSkeleton /><ListRowSkeleton />
          <ListRowSkeleton /><ListRowSkeleton /><ListRowSkeleton />
          <ListRowSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.title}>My Schedule</Text>
          <Text style={s.subtitle}>Set which days and slots you're available</Text>
        </View>
        <TouchableOpacity
          style={[s.saveBtn, isPending && s.saveBtnDisabled]}
          onPress={handleSave}
          disabled={isPending}
        >
          {isPending
            ? <ActivityIndicator size="small" color="#fff" />
            : <Text style={s.saveBtnText}>Save</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Today highlight */}
        <View style={s.todayBanner}>
          <Text style={s.todayText}>
            Today is <Text style={s.todayDay}>{DAY_FULL[today]}</Text> — you are{' '}
            <Text style={[s.todayStatus, { color: days[today]?.is_active ? colors.forest : colors.crimson }]}>
              {days[today]?.is_active ? 'available' : 'not available'}
            </Text>
          </Text>
        </View>

        {days.map((day, i) => (
          <View key={day.day_of_week} style={[s.dayCard, i === today && s.dayCardToday]}>
            {/* Day row */}
            <View style={s.dayRow}>
              <View style={s.dayLabel}>
                <Text style={[s.dayShort, !day.is_active && s.dimText]}>{DAY_LABELS[day.day_of_week]}</Text>
                <Text style={[s.dayFull, !day.is_active && s.dimText]}>{DAY_FULL[day.day_of_week]}</Text>
              </View>
              <Switch
                value={day.is_active}
                onValueChange={(val) => update(i, { is_active: val })}
                trackColor={{ false: colors.border, true: colors.saffron }}
                thumbColor={day.is_active ? '#fff' : colors.textMuted}
              />
            </View>

            {/* Slot toggles — only when day is active */}
            {day.is_active && (
              <View style={s.slots}>
                <SlotChip
                  label="Morning"
                  sublabel="8:00 AM – 12:00 PM"
                  active={day.slot_morning}
                  onToggle={() => update(i, { slot_morning: !day.slot_morning })}
                />
                <SlotChip
                  label="Evening"
                  sublabel="5:00 PM – 8:00 PM"
                  active={day.slot_evening}
                  onToggle={() => update(i, { slot_evening: !day.slot_evening })}
                />
              </View>
            )}
          </View>
        ))}

        <Text style={s.hint}>
          💡 Customers can only book slots on days you mark as available.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SlotChip({ label, sublabel, active, onToggle }: {
  label: string; sublabel: string; active: boolean; onToggle: () => void;
}) {
  return (
    <TouchableOpacity
      style={[s.slotChip, active && s.slotChipOn]}
      onPress={onToggle}
      activeOpacity={0.8}
    >
      <Text style={[s.slotLabel, active && s.slotLabelOn]}>{label}</Text>
      <Text style={[s.slotSub, active && s.slotSubOn]}>{sublabel}</Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displaySm.fontSize, color: colors.charcoal },
  subtitle: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary, marginTop: 2 },
  skeletonWrap: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.sm },
  saveBtn: {
    backgroundColor: colors.saffronDark, borderRadius: radius.md,
    paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, marginTop: 4,
    minHeight: 36,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.sm },
  todayBanner: {
    backgroundColor: colors.blueLight, borderRadius: radius.md,
    padding: spacing.md, marginBottom: spacing.sm,
  },
  todayText: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.blue },
  todayDay: { fontFamily: 'Inter-SemiBold' },
  todayStatus: { fontFamily: 'Inter-SemiBold' },
  dayCard: {
    backgroundColor: colors.cardBg, borderRadius: radius.lg,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, gap: spacing.sm,
  },
  dayCardToday: { borderColor: colors.saffron, borderWidth: 2 },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dayLabel: { gap: 1 },
  dayShort: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal },
  dayFull: { fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  dimText: { color: colors.textMuted },
  slots: { flexDirection: 'row', gap: spacing.sm },
  slotChip: {
    flex: 1, padding: spacing.sm, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.inputBg, gap: 2,
  },
  slotChipOn: { borderColor: colors.saffron, backgroundColor: colors.saffronLight },
  slotLabel: { fontFamily: 'Inter-SemiBold', fontSize: typography.bodySm.fontSize, color: colors.textSecondary },
  slotLabelOn: { color: colors.saffronDark },
  slotSub: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.textMuted },
  slotSubOn: { color: colors.saffronDark },
  hint: {
    fontFamily: 'Inter-Regular', fontSize: typography.bodySm.fontSize,
    color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm,
  },
});
