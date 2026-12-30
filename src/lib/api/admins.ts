// CRUD de usuarios del panel.
// - mock: localStorage; siembra dos demos.
// - rest: /api/admins (Laravel/Sanctum) — devuelve admins con email y password_hash.
// - supabase: queda legado, por si se vuelve atras.

import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { makeMockCollection } from './_mock/collection';
import { http, httpData } from '../http';
import type { AdminRow, AdminRole } from '../../types/database';

const MOCK_ADMIN_KEY = 'jr-mock-admins';

function seed(): AdminRow[] {
  const now = new Date().toISOString();
  return [
    { user_id: 'mock-user-admin',  role: 'admin',  display_name: 'Administradora demo', last_seen_at: now,  created_at: now, updated_at: now },
    { user_id: 'mock-user-editor', role: 'editor', display_name: 'Editor demo',         last_seen_at: null, created_at: now, updated_at: now },
  ];
}

type Compat = AdminRow & { id: string };
const mock = makeMockCollection<Compat>(MOCK_ADMIN_KEY, () =>
  seed().map((r) => ({ ...r, id: r.user_id })),
);

export type InvitePayload = {
  email: string;
  display_name: string;
  role: AdminRole;
  password?: string;   // requerido por el backend REST; opcional en mock
};

const EMAIL_BY_USER: Record<string, string> = {
  'mock-user-admin': 'admin@demo.cl',
  'mock-user-editor': 'editor@demo.cl',
};

function readEmailMap(): Record<string, string> {
  if (typeof localStorage === 'undefined') return { ...EMAIL_BY_USER };
  try {
    const raw = localStorage.getItem(MOCK_ADMIN_KEY + '-emails');
    if (!raw) return { ...EMAIL_BY_USER };
    return { ...EMAIL_BY_USER, ...(JSON.parse(raw) as Record<string, string>) };
  } catch { return { ...EMAIL_BY_USER }; }
}

function writeEmailMap(m: Record<string, string>) {
  if (typeof localStorage === 'undefined') return;
  try { localStorage.setItem(MOCK_ADMIN_KEY + '-emails', JSON.stringify(m)); } catch { /* vacio */ }
}

export type AdminUserRow = AdminRow & { email: string };

// Shape que devuelve el backend REST: id + email + role + display_name + timestamps.
type RestAdmin = {
  id: string;
  email: string;
  role: AdminRole;
  display_name: string | null;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
};

function toAdminUserRow(r: RestAdmin): AdminUserRow {
  return {
    user_id: r.id,
    email: r.email,
    role: r.role,
    display_name: r.display_name,
    last_seen_at: r.last_seen_at,
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}

export const adminAdmins = {
  async list(): Promise<AdminUserRow[]> {
    if (DATA_SOURCE === 'mock') {
      const emails = readEmailMap();
      return mock.list().map((r) => ({ ...r, email: emails[r.user_id] ?? '—' }));
    }
    if (DATA_SOURCE === 'rest') {
      const rows = await httpData<RestAdmin[]>('/api/admins');
      return rows.map(toAdminUserRow);
    }
    const sb = getSupabase();
    const { data, error } = await sb.from('admins').select('*').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data as AdminRow[]).map((r) => ({ ...r, email: '' }));
  },

  async invite(payload: InvitePayload): Promise<AdminUserRow> {
    if (DATA_SOURCE === 'mock') {
      const email = payload.email.trim().toLowerCase();
      const exists = mock.list().some((r) => readEmailMap()[r.user_id]?.toLowerCase() === email);
      if (exists) throw new Error('Ya existe un usuario con ese correo.');
      const userId = 'mock-' + Math.random().toString(16).slice(2, 10);
      const now = new Date().toISOString();
      const created = mock.create({
        user_id: userId, role: payload.role, display_name: payload.display_name,
        last_seen_at: null, created_at: now, updated_at: now, id: userId,
      } as Compat);
      const emails = readEmailMap();
      emails[userId] = email;
      writeEmailMap(emails);
      return { ...created, email };
    }
    if (DATA_SOURCE === 'rest') {
      if (!payload.password || payload.password.length < 8) {
        throw new Error('Debes indicar una contraseña inicial (mínimo 8 caracteres).');
      }
      const row = await httpData<RestAdmin>('/api/admins', {
        method: 'POST',
        body: {
          email: payload.email.trim().toLowerCase(),
          display_name: payload.display_name,
          role: payload.role,
          password: payload.password,
        },
      });
      return toAdminUserRow(row);
    }
    throw new Error('La invitación requiere la Edge Function invite_admin.');
  },

  async setRole(userId: string, role: AdminRole): Promise<void> {
    if (DATA_SOURCE === 'mock') {
      mock.update(userId, { role, updated_at: new Date().toISOString() });
      return;
    }
    if (DATA_SOURCE === 'rest') {
      await httpData<RestAdmin>(`/api/admins/${userId}`, { method: 'PATCH', body: { role } });
      return;
    }
    const sb = getSupabase();
    const { error } = await sb.from('admins').update({ role }).eq('user_id', userId);
    if (error) throw new Error(error.message);
  },

  async remove(userId: string): Promise<void> {
    if (DATA_SOURCE === 'mock') {
      mock.remove(userId);
      const emails = readEmailMap();
      delete emails[userId];
      writeEmailMap(emails);
      return;
    }
    if (DATA_SOURCE === 'rest') {
      await http(`/api/admins/${userId}`, { method: 'DELETE' });
      return;
    }
    const sb = getSupabase();
    const { error } = await sb.from('admins').delete().eq('user_id', userId);
    if (error) throw new Error(error.message);
  },
};
