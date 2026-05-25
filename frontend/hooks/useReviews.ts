import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { Review } from '@/types/database';

export type ReviewWithCustomer = Review & {
  customer_name?: string;
  customer_avatar?: string | null;
};

export function useOrderReview(orderId: string | null) {
  return useQuery({
    queryKey: ['order_review', orderId],
    queryFn: async () => {
      const { data } = await supabase
        .from('reviews')
        .select('id')
        .eq('order_id', orderId!)
        .maybeSingle();
      return data as { id: string } | null;
    },
    enabled: !!orderId,
  });
}

export function useChefReviews(chefProfileId: string | null) {
  return useQuery({
    queryKey: ['chef_reviews', chefProfileId],
    queryFn: async () => {
      const { data, error } = await (supabase.from('reviews') as any)
        .select('*, profiles!customer_id(display_name, avatar_url)')
        .eq('chef_id', chefProfileId!)
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      return ((data ?? []) as any[]).map((r: any) => ({
        ...r,
        customer_name: r.profiles?.display_name,
        customer_avatar: r.profiles?.avatar_url,
        profiles: undefined,
      })) as ReviewWithCustomer[];
    },
    enabled: !!chefProfileId,
  });
}

export function useSubmitReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      orderId: string;
      chefId: string;
      customerId: string;
      rating: number;
      tags: string[];
      comment: string;
    }) => {
      const { data, error } = await supabase
        .from('reviews')
        .insert({
          order_id: payload.orderId,
          chef_id: payload.chefId,
          customer_id: payload.customerId,
          rating: payload.rating,
          tags: payload.tags,
          comment: payload.comment || null,
        } as any)
        .select()
        .single();
      if (error) throw error;
      return data as Review;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['order_review', vars.orderId] });
      qc.invalidateQueries({ queryKey: ['chef_reviews', vars.chefId] });
      qc.invalidateQueries({ queryKey: ['chef_public_profile'] });
      qc.invalidateQueries({ queryKey: ['my_chef_profile'] });
      qc.invalidateQueries({ queryKey: ['nearby_chefs'] });
    },
  });
}
