// Backend mock de autenticacion. Dos usuarios demo con contrasena fija.
//
// IMPORTANTE: este modulo SOLO debe cargarse cuando VITE_DATA_SOURCE === 'mock'.
// La guardia runtime abajo evita que, por un accidente de refactor, el panel
// termine aceptando credenciales demo contra un backend real.

import { DATA_SOURCE } from '../../lib/dataSource';
import type { AuthAdapter, Session, AdminUser } from './types';
import { AuthError } from './types';

if (DATA_SOURCE !== 'mock') {
  throw new Error(
    '[auth] mockAuth se cargó con VITE_DATA_SOURCE=' + DATA_SOURCE +
      '. Este modulo SOLO puede usarse en modo mock.',
  );
}

const STORAGE_KEY = 'jr-mock-session-v1';
const PASSWORD = 'demo1234';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const USERS: Record<string, AdminUser> = {
  'admin@demo.cl': {
    id: 'mock-user-admin',
    email: 'admin@demo.cl',
    display_name: 'Administradora demo',
    role: 'admin',
  },
  'editor@demo.cl': {
    id: 'mock-user-editor',
    email: 'editor@demo.cl',
    display_name: 'Editor demo',
    role: 'editor',
  },
};

function readSession(): Session | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (!s?.user?.email || typeof s.expires_at !== 'number') return null;
    if (s.expires_at < Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

function writeSession(s: Session | null) {
  if (typeof localStorage === 'undefined') return;
  try {
    if (s) localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // silencioso
  }
}

async function wait(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

export const mockAdapter: AuthAdapter = {
  async getSession() {
    return readSession();
  },
  async signIn(email, password) {
    await wait(350);
    const key = email.trim().toLowerCase();
    const user = USERS[key];
    if (!user || password !== PASSWORD) {
      throw new AuthError('Correo o contrasena incorrectos.');
    }
    const session: Session = { user, expires_at: Date.now() + SEVEN_DAYS_MS };
    writeSession(session);
    return session;
  },
  async signOut() {
    writeSession(null);
  },
  subscribe(cb) {
    const handler = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      cb(readSession());
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  },
};

export default mockAdapter;
