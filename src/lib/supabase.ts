import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { DATA_SOURCE } from './dataSource';

// Cliente Supabase: solo se instancia si la fuente es "supabase".
// Si por error se usa en modo "mock" lanza, para no enmascarar un bug.
let _client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (DATA_SOURCE !== 'supabase') {
    throw new Error('getSupabase() llamado en modo mock. Revisa VITE_DATA_SOURCE.');
  }
  if (_client) return _client;
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      'VITE_DATA_SOURCE=supabase pero faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY.',
    );
  }
  _client = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true },
  });
  return _client;
}
