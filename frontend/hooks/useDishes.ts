import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { Dish, DietType, SpiceLevel } from '@/types/database';

export function useChefDishes(chefProfileId: string | null) {
  return useQuery({
    queryKey: ['chef_dishes', chefProfileId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dishes')
        .select('*')
        .eq('chef_id', chefProfileId!)
        .eq('is_available', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Dish[];
    },
    enabled: !!chefProfileId,
  });
}

export function useMyDishes(chefProfileId: string | null) {
  return useQuery({
    queryKey: ['my_dishes', chefProfileId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dishes')
        .select('*')
        .eq('chef_id', chefProfileId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Dish[];
    },
    enabled: !!chefProfileId,
  });
}

export interface AddDishInput {
  chefId: string;
  name: string;
  description?: string;
  imageUrl?: string;
  cuisineTypes: string[];
  dietType: DietType;
  spiceLevel: SpiceLevel;
  price: number;
}

export function useAddDish() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AddDishInput) => {
      const { data, error } = await supabase
        .from('dishes')
        .insert({
          chef_id: input.chefId,
          name: input.name,
          description: input.description ?? null,
          image_url: input.imageUrl,
          cuisine_types: input.cuisineTypes,
          diet_type: input.dietType,
          spice_level: input.spiceLevel,
          price: input.price,
        } as any)
        .select()
        .single();
      if (error) throw error;
      return data as Dish;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['my_dishes', data.chef_id] });
    },
  });
}

export function useDish(dishId: string | null) {
  return useQuery({
    queryKey: ['dish', dishId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dishes')
        .select('*')
        .eq('id', dishId!)
        .single();
      if (error) throw error;
      return data as Dish;
    },
    enabled: !!dishId,
  });
}

export interface UpdateDishInput {
  dishId: string;
  chefId: string;
  name?: string;
  description?: string;
  imageUrl?: string | null;
  cuisineTypes?: string[];
  dietType?: DietType;
  spiceLevel?: SpiceLevel;
  price?: number;
}

export function useUpdateDish() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateDishInput) => {
      const patch: Record<string, unknown> = {};
      if (input.name !== undefined) patch.name = input.name;
      if (input.description !== undefined) patch.description = input.description || null;
      if (input.imageUrl !== undefined) patch.image_url = input.imageUrl;
      if (input.cuisineTypes !== undefined) patch.cuisine_types = input.cuisineTypes;
      if (input.dietType !== undefined) patch.diet_type = input.dietType;
      if (input.spiceLevel !== undefined) patch.spice_level = input.spiceLevel;
      if (input.price !== undefined) patch.price = input.price;

      const { error } = await (supabase.from('dishes') as any)
        .update(patch)
        .eq('id', input.dishId);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['my_dishes', vars.chefId] });
      qc.invalidateQueries({ queryKey: ['dish', vars.dishId] });
    },
  });
}

export function useToggleDishAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      dishId,
      isAvailable,
      chefId,
    }: {
      dishId: string;
      isAvailable: boolean;
      chefId: string;
    }) => {
      const { error } = await (supabase.from('dishes') as any)
        .update({ is_available: isAvailable })
        .eq('id', dishId);
      if (error) throw error;
      return { chefId };
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['my_dishes', res.chefId] });
    },
  });
}
