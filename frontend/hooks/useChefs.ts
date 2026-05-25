import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { NearbyChef, ChefProfile, Profile } from '@/types/database';

export interface ChefPublicData {
  profile: Profile;
  chefProfile: ChefProfile;
}

export function useNearbyChefs(
  lat: number | null,
  lng: number | null,
  radiusKm: number,
  cuisineFilter?: string | null,
) {
  return useQuery({
    queryKey: ['nearby_chefs', lat, lng, radiusKm, cuisineFilter ?? null],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)('get_nearby_chefs', {
        lat: lat!,
        lng: lng!,
        radius_km: radiusKm,
        cuisine_filter: cuisineFilter ?? null,
      });
      if (error) throw error;
      return (data ?? []) as NearbyChef[];
    },
    enabled: lat !== null && lng !== null,
    staleTime: 2 * 60 * 1000,
  });
}

export function useChefPublicProfile(userId: string | null) {
  return useQuery({
    queryKey: ['chef_public_profile', userId],
    queryFn: async (): Promise<ChefPublicData> => {
      const [profileRes, chefRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId!).single(),
        supabase.from('chef_profiles').select('*').eq('user_id', userId!).single(),
      ]);
      if (profileRes.error) throw profileRes.error;
      if (chefRes.error) throw chefRes.error;
      return { profile: profileRes.data as Profile, chefProfile: chefRes.data as ChefProfile };
    },
    enabled: !!userId,
  });
}

export function useMyChefProfile(userId: string | null) {
  return useQuery({
    queryKey: ['my_chef_profile', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chef_profiles')
        .select('*')
        .eq('user_id', userId!)
        .maybeSingle();
      if (error) throw error;
      return data as ChefProfile | null;
    },
    enabled: !!userId,
  });
}

export interface SearchableChef {
  id: string;          // chef_profiles.id
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  specializations: string[];
  average_rating: number;
  total_orders: number;
  total_reviews: number;
  badge_level: string;
  is_premium: boolean;
  location_text: string;
  bio: string;
  experience_years: number;
}

export function useAllChefs() {
  return useQuery({
    queryKey: ['all_chefs'],
    queryFn: async () => {
      const { data, error } = await (supabase.from('chef_profiles') as any)
        .select('*, profiles!user_id(id, display_name, avatar_url)')
        .order('average_rating', { ascending: false });
      if (error) throw error;
      return ((data ?? []) as any[]).map((cp: any): SearchableChef => ({
        id: cp.id,
        user_id: cp.profiles?.id ?? '',
        display_name: cp.profiles?.display_name ?? '',
        avatar_url: cp.profiles?.avatar_url ?? null,
        specializations: cp.specializations ?? [],
        average_rating: cp.average_rating ?? 0,
        total_orders: cp.total_orders ?? 0,
        total_reviews: cp.total_reviews ?? 0,
        badge_level: cp.badge_level ?? 'none',
        is_premium: cp.is_premium ?? false,
        location_text: cp.location_text ?? '',
        bio: cp.bio ?? '',
        experience_years: cp.experience_years ?? 0,
      }));
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateChefProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      userId: string;
      chefProfileId: string;
      displayName?: string;
      avatarUrl?: string;
      bio?: string;
      specializations?: string[];
      experienceYears?: number;
      locationText?: string;
      lat?: number | null;
      lng?: number | null;
    }) => {
      const ops: Promise<unknown>[] = [];

      const profilePatch: Record<string, unknown> = {};
      if (payload.displayName !== undefined) profilePatch.display_name = payload.displayName;
      if (payload.avatarUrl !== undefined) profilePatch.avatar_url = payload.avatarUrl;

      if (Object.keys(profilePatch).length > 0) {
        ops.push(
          (supabase.from('profiles') as any)
            .update(profilePatch)
            .eq('id', payload.userId)
            .then(({ error }: { error: unknown }) => { if (error) throw error; }),
        );
      }

      const chefPatch: Record<string, unknown> = {};
      if (payload.bio !== undefined) chefPatch.bio = payload.bio;
      if (payload.specializations !== undefined) chefPatch.specializations = payload.specializations;
      if (payload.experienceYears !== undefined) chefPatch.experience_years = payload.experienceYears;
      if (payload.locationText !== undefined) chefPatch.location_text = payload.locationText;
      if (payload.lat != null && payload.lng != null) {
        chefPatch.location = `SRID=4326;POINT(${payload.lng} ${payload.lat})`;
      }

      if (Object.keys(chefPatch).length > 0) {
        ops.push(
          (supabase.from('chef_profiles') as any)
            .update(chefPatch)
            .eq('id', payload.chefProfileId)
            .then(({ error }: { error: unknown }) => { if (error) throw error; }),
        );
      }

      await Promise.all(ops);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['my_chef_profile', vars.userId] });
    },
  });
}

export function useCreateChefProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      userId: string;
      displayName: string;
      bio: string;
      specializations: string[];
      experienceYears: number;
      locationText: string;
      lat?: number | null;
      lng?: number | null;
    }) => {
      const chefRow: Record<string, unknown> = {
        user_id: payload.userId,
        bio: payload.bio,
        specializations: payload.specializations,
        experience_years: payload.experienceYears,
        location_text: payload.locationText,
      };
      if (payload.lat != null && payload.lng != null) {
        chefRow.location = `SRID=4326;POINT(${payload.lng} ${payload.lat})`;
      }

      const [profileUpdate, chefInsert] = await Promise.all([
        (supabase.from('profiles') as any)
          .update({ display_name: payload.displayName })
          .eq('id', payload.userId),
        supabase
          .from('chef_profiles')
          .insert(chefRow as any)
          .select()
          .single(),
      ]);
      if (profileUpdate.error) throw profileUpdate.error;
      if (chefInsert.error) throw chefInsert.error;
      return chefInsert.data as ChefProfile;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['my_chef_profile', vars.userId] });
    },
  });
}
