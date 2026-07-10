import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

let client: SupabaseClient | null = null;

// Lazy singleton: Expo's web output pre-renders on Node during SSR, where
// supabase-js's realtime client throws trying to open a WebSocket (Node 20
// has none globally) as soon as createClient() runs. Only ever constructing
// it on first real use (inside an event handler, never during render) keeps
// SSR from touching this module's side effects at all.
export function getSupabase() {
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}

export async function ensureSession() {
  const { data } = await getSupabase().auth.getSession();
  if (!data.session) {
    throw new Error('No hay sesión activa — esto no debería pasar dentro de (app)/, que ya exige login.');
  }
  return data.session;
}
