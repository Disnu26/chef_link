import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import type { UserRole } from '@/types/database';

export function useAuth() {
  const { session, profile, role, isLoading, reset } = useAuthStore();

  async function signInWithPhone(phone: string) {
    const { error } = await supabase.auth.signInWithOtp({
      phone,
      options: { channel: 'sms' },
    });
    if (error) throw error;
  }

  async function verifyOtp(phone: string, token: string) {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });
    if (error) throw error;
    return data;
  }

  async function createProfile(userId: string, role: UserRole, displayName: string) {
    const { data, error } = await supabase
      .from('profiles')
      .insert({ id: userId, role, display_name: displayName, phone: null, avatar_url: null, city: 'Chennai', language: 'en' } as any)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  /** Full registration: creates auth user + profile via edge function, then signs in. */
  async function registerUser(
    role: UserRole,
    displayName: string,
    username: string,
    password: string,
  ) {
    const { data, error } = await supabase.functions.invoke('register-user', {
      body: { username, password, role, displayName },
    });
    if (error) throw new Error(error.message);
    if (data?.error) throw new Error(data.error);

    // Sign in immediately to get the session (auth gate picks it up automatically)
    const { error: signInErr } = await supabase.auth.signInWithPassword({
      email: data.email as string,
      password,
    });
    if (signInErr) throw signInErr;
  }

  async function signInWithUsername(username: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: `${username}@cheflink.internal`,
      password,
    });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    reset(); // clear store first so AuthGate redirects immediately
    await supabase.auth.signOut(); // then clear supabase session from SecureStore
  }

  async function switchRole() {
    if (!profile) return;
    const newRole = profile.role === 'chef' ? 'customer' : 'chef';
    const { data, error } = await (supabase.from('profiles') as any)
      .update({ role: newRole })
      .eq('id', profile.id)
      .select()
      .single();
    if (error) throw error;
    // Update store — AuthGate will automatically redirect to the right group
    const { setProfile } = useAuthStore.getState();
    setProfile(data);
  }

  return { session, profile, role, isLoading, signInWithPhone, verifyOtp, createProfile, registerUser, signInWithUsername, signOut, switchRole };
}
