// Backend Supabase de autenticacion. Placeholder funcional para la Fase 2
// "en serio": una vez conectemos Supabase, auth.signInWithPassword +
// consulta a `admins` (filtrada por auth.uid() via RLS) completan la sesion.

import { DATA_SOURCE } from '../../lib/dataSource';
import { getSupabase } from '../../lib/supabase';
import type { AuthAdapter, Session, AdminRole } from './types';
import { AuthError } from './types';

if (DATA_SOURCE !== 'supabase') {
  throw new Error(
    '[auth] supabaseAuth se cargó con VITE_DATA_SOURCE=' + DATA_SOURCE +
      '. Este modulo SOLO puede usarse en modo supabase.',
  );
}

async function buildSession(email: string | undefined, userId: string | undefined): Promise<Session | null> {
  if (!email || !userId) return null;
  const sb = getSupabase();
  const { data, error } = await sb
    .from('admins')
    .select('user_id, role, display_name')
    .eq('user_id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return {
    user: {
      id: userId,
      email,
      display_name: (data.display_name as string | null) ?? null,
      role: data.role as AdminRole,
    },
    // Supabase gestiona la expiracion por su lado; marcamos un horizonte
    // amplio para que el gate client-side no cierre antes.
    expires_at: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
}

export const supabaseAdapter: AuthAdapter = {
  async getSession() {
    const sb = getSupabase();
    const { data } = await sb.auth.getSession();
    const u = data.session?.user;
    return buildSession(u?.email, u?.id);
  },
  async signIn(email, password) {
    const sb = getSupabase();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error || !data.user) throw new AuthError(error?.message ?? 'No pudimos iniciar sesion.');
    const session = await buildSession(data.user.email, data.user.id);
    if (!session) {
      await sb.auth.signOut();
      throw new AuthError('Esta cuenta no tiene permisos de panel.');
    }
    return session;
  },
  async signOut() {
    const sb = getSupabase();
    await sb.auth.signOut();
  },
  subscribe(cb) {
    const sb = getSupabase();
    const { data } = sb.auth.onAuthStateChange(async (_evt, s) => {
      cb(await buildSession(s?.user?.email, s?.user?.id));
    });
    return () => data.subscription.unsubscribe();
  },
};

export default supabaseAdapter;
