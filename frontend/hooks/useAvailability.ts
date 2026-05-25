import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface DayAvailability {
  id?: string;
  chef_id: string;
  day_of_week: number; // 0=Sunday … 6=Saturday
  is_active: boolean;
  slot_morning: boolean;
  slot_evening: boolean;
}

const DEFAULT_DAYS = (chefId: string): DayAvailability[] =>
  [0, 1, 2, 3, 4, 5, 6].map((d) => ({
    chef_id: chefId,
    day_of_week: d,
    is_active: d >= 1 && d <= 5, // Mon–Fri on by default
    slot_morning: true,
    slot_evening: true,
  }));

export function useAvailability(chefProfileId: string | null) {
  return useQuery({
    queryKey: ['availability', chefProfileId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chef_availability')
        .select('*')
        .eq('chef_id', chefProfileId!)
        .order('day_of_week');
      if (error) throw error;
      if (!data || data.length === 0) return DEFAULT_DAYS(chefProfileId!);
      // Fill any missing days with defaults
      const existing = data as DayAvailability[];
      return [0, 1, 2, 3, 4, 5, 6].map((d) => {
        const found = existing.find((e) => e.day_of_week === d);
        return found ?? { chef_id: chefProfileId!, day_of_week: d, is_active: false, slot_morning: true, slot_evening: true };
      });
    },
    enabled: !!chefProfileId,
  });
}

export function useSaveAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (days: DayAvailability[]) => {
      const rows = days.map(({ id: _id, ...rest }) => rest); // strip id for upsert
      const { error } = await (supabase.from('chef_availability') as any)
        .upsert(rows, { onConflict: 'chef_id,day_of_week' });
      if (error) throw error;
    },
    onSuccess: (_, days) => {
      qc.invalidateQueries({ queryKey: ['availability', days[0]?.chef_id] });
      qc.invalidateQueries({ queryKey: ['nearby_chefs'] });
    },
  });
}
