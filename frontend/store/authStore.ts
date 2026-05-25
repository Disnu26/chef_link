import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';

type UserRole = 'customer' | 'chef' | null;

interface Profile {
  id: string;
  role: UserRole;
  display_name: string;
  phone: string | null;
  avatar_url: string | null;
  city: string;
  language: 'en' | 'ta';
}

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  role: UserRole;
  isLoading: boolean;
  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  profile: null,
  role: null,
  isLoading: true,
  setSession: (session) =>
    set({ session, user: session?.user ?? null }),
  setProfile: (profile) =>
    set({ profile, role: profile?.role ?? null }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () =>
    set({ session: null, user: null, profile: null, role: null, isLoading: false }),
}));
