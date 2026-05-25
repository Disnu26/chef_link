import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface SavedChefItem {
  savedId: string;
  chefProfileId: string;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  averageRating: number;
  totalReviews: number;
  specializations: string[];
  locationText: string;
}

export function useSavedChefIds(customerId: string | null) {
  return useQuery({
    queryKey: ['saved_chef_ids', customerId],
    queryFn: async () => {
      const { data, error } = await (supabase.from('saved_chefs') as any)
        .select('chef_id')
        .eq('customer_id', customerId!);
      if (error) throw error;
      return ((data ?? []) as any[]).map((r) => r.chef_id as string);
    },
    enabled: !!customerId,
    staleTime: 60 * 1000,
  });
}

export function useSavedChefs(customerId: string | null) {
  return useQuery({
    queryKey: ['saved_chefs', customerId],
    queryFn: async () => {
      const { data, error } = await (supabase.from('saved_chefs') as any)
        .select('id, chef_id, chef_profiles!chef_id(id, user_id, average_rating, total_reviews, specializations, location_text, profiles!user_id(display_name, avatar_url))')
        .eq('customer_id', customerId!);
      if (error) throw error;
      return ((data ?? []) as any[]).map((row): SavedChefItem => ({
        savedId: row.id,
        chefProfileId: row.chef_profiles?.id ?? '',
        userId: row.chef_profiles?.user_id ?? '',
        displayName: row.chef_profiles?.profiles?.display_name ?? '',
        avatarUrl: row.chef_profiles?.profiles?.avatar_url ?? null,
        averageRating: row.chef_profiles?.average_rating ?? 0,
        totalReviews: row.chef_profiles?.total_reviews ?? 0,
        specializations: row.chef_profiles?.specializations ?? [],
        locationText: row.chef_profiles?.location_text ?? '',
      }));
    },
    enabled: !!customerId,
  });
}

export function useToggleSaveChef() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      customerId: string;
      chefId: string;
      isSaved: boolean;
    }) => {
      if (vars.isSaved) {
        const { error } = await (supabase.from('saved_chefs') as any)
          .delete()
          .eq('customer_id', vars.customerId)
          .eq('chef_id', vars.chefId);
        if (error) throw error;
      } else {
        const { error } = await (supabase.from('saved_chefs') as any)
          .insert({ customer_id: vars.customerId, chef_id: vars.chefId });
        if (error) throw error;
      }
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['saved_chef_ids', vars.customerId] });
      qc.invalidateQueries({ queryKey: ['saved_chefs', vars.customerId] });
    },
  });
}
