// Adapter de auth contra el backend REST (Laravel + Sanctum).
// - signIn -> POST /auth/login -> guarda el token y devuelve Session.
// - getSession -> si hay token, hace GET /auth/me; si falla, limpia y null.
// - signOut -> POST /auth/logout (best effort) + limpia token.
// - subscribe: Sanctum no empuja cambios, pero sincronizamos entre pestanas
//   escuchando storage events del token.

import { DATA_SOURCE } from '../../lib/dataSource';
import { http, setToken, getToken } from '../../lib/http';
import type { AuthAdapter, Session, AdminRole } from './types';
import { AuthError } from './types';

if (DATA_SOURCE !== 'rest') {
  throw new Error(
    '[auth] restAuth se cargo con VITE_DATA_SOURCE=' + DATA_SOURCE +
      '. Este modulo SOLO puede usarse en modo rest.',
  );
}

type LoginResponse = {
  token: string;
  expires_in: number;
  user: { id: string; email: string; display_name: string | null; role: AdminRole };
};

type MeResponse = {
  user: { id: string; email: string; display_name: string | null; role: AdminRole };
};

function toSession(user: MeResponse['user'], expiresInSec?: number): Session {
  const expMs = expiresInSec ? Date.now() + expiresInSec * 1000 : Date.now() + 30 * 24 * 60 * 60 * 1000;
  return { user, expires_at: expMs };
}

export const restAdapter: AuthAdapter = {
  async getSession() {
    if (!getToken()) return null;
    try {
      const me = await http<MeResponse>('/api/auth/me');
      return toSession(me.user);
    } catch (e) {
      // Token inválido o expirado: limpio y devuelvo null.
      setToken(null);
      return null;
    }
  },

  async signIn(email, password) {
    try {
      const res = await http<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
        anonymous: true,
      });
      setToken(res.token);
      return toSession(res.user, res.expires_in);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'No pudimos iniciar sesion.';
      throw new AuthError(msg);
    }
  },

  async signOut() {
    try { await http('/api/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    setToken(null);
  },

  subscribe(cb) {
    const handler = (e: StorageEvent) => {
      if (e.key !== 'jr_auth_token') return;
      if (!e.newValue) { cb(null); return; }
      // Otra pestana inicio sesion: pedimos /me para armar la Session.
      http<MeResponse>('/api/auth/me')
        .then((me) => cb(toSession(me.user)))
        .catch(() => cb(null));
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  },
};

export default restAdapter;
