import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';

import { getSupabase } from '@/lib/supabase';

type AuthState = {
  session: Session | null;
  initializing: boolean;
  init: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<{ needsEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  initializing: true,

  init: () => {
    const supabase = getSupabase();
    supabase.auth.getSession().then(({ data }) => {
      set({ session: data.session, initializing: false });
    });
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, initializing: false });
    });
  },

  signIn: async (email, password) => {
    const { error } = await getSupabase().auth.signInWithPassword({ email, password });
    if (error) throw error;
  },

  signUp: async (email, password) => {
    const { data, error } = await getSupabase().auth.signUp({ email, password });
    if (error) throw error;
    return { needsEmailConfirmation: !data.session };
  },

  signOut: async () => {
    await getSupabase().auth.signOut();
  },
}));
