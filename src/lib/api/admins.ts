// CRUD de usuarios del panel. En modo mock se guarda en localStorage y se
// siembra desde los dos usuarios demo. En Supabase es una lectura de la
// tabla admins (filtrada por RLS para admin) + llamadas a una Edge Function
// para crear/desactivar (porque require service role).

import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { makeMockCollection } from './_mock/collection';
import type { AdminRow, AdminRole } from '../../types/database';

const MOCK_ADMIN_KEY = 'jr-mock-admins';

function seed(): AdminRow[] {
  const now = new Date().toISOString();
  return [
    {
      user_id: 'mock-user-admin',
      role: 'admin',
      display_name: 'Administradora demo',
      last_seen_at: now,
      created_at: now,
      updated_at: now,
    },
    {
      user_id: 'mock-user-editor',
      role: 'editor',
      display_name: 'Editor demo',
      last_seen_at: null,
      created_at: now,
      updated_at: now,
    },
  ];
}

// `makeMockCollection` espera un `id`; mapeamos user_id <-> id.
type Compat = AdminRow & { id: string };
const mock = makeMockCollection<Compat>(MOCK_ADMIN_KEY, () =>
  seed().map((r) => ({ ...r, id: r.user_id })),
);

export type InvitePayload = {
  email: string;
  display_name: string;
  role: AdminRole;
};

// La lista expuesta junta user_id/email para la UI (el email vive en
// auth.users en Supabase; en mock lo almacenamos aparte).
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

export const adminAdmins = {
  async list(): Promise<AdminUserRow[]> {
    if (DATA_SOURCE === 'mock') {
      const emails = readEmailMap();
      return mock.list().map((r) => ({
        ...r,
        email: emails[r.user_id] ?? '—',
      }));
    }
    const sb = getSupabase();
    // auth.users no es accesible via REST; el admin solo ve admins + email
    // propio. Para listar emails de otros se necesita una Edge Function.
    // Aqui devolvemos admins sin email para no fallar; la UI mostrara una
    // nota en la Fase 2 "en serio".
    const { data, error } = await sb.from('admins').select('*').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data as AdminRow[]).map((r) => ({ ...r, email: '' }));
  },

  async invite(payload: InvitePayload): Promise<AdminUserRow> {
    if (DATA_SOURCE === 'mock') {
      const email = payload.email.trim().toLowerCase();
      const exists = mock.list().some((r) =>
        readEmailMap()[r.user_id]?.toLowerCase() === email,
      );
      if (exists) throw new Error('Ya existe un usuario con ese correo.');
      const userId = 'mock-' + Math.random().toString(16).slice(2, 10);
      const now = new Date().toISOString();
      const created = mock.create({
        user_id: userId,
        role: payload.role,
        display_name: payload.display_name,
        last_seen_at: null,
        created_at: now,
        updated_at: now,
        id: userId,
      } as Compat);
      const emails = readEmailMap();
      emails[userId] = email;
      writeEmailMap(emails);
      return { ...created, email };
    }
    // Supabase: llamar a Edge Function `invite_admin`.
    throw new Error('La invitación de usuarios requiere la Edge Function invite_admin (Fase posterior).');
  },

  async setRole(userId: string, role: AdminRole): Promise<void> {
    if (DATA_SOURCE === 'mock') {
      mock.update(userId, { role, updated_at: new Date().toISOString() });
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
    // En Supabase, borrar la fila de admins no elimina el usuario auth.
    // Para "desactivar" solo quitamos el admin.
    const sb = getSupabase();
    const { error } = await sb.from('admins').delete().eq('user_id', userId);
    if (error) throw new Error(error.message);
  },
};
