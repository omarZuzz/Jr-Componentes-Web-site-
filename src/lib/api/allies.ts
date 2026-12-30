import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import { seedAllies } from './_mock/seed';
import { restCrud } from './_rest/crud';
import type { AllyRow } from '../../types/database';
import type { Ally } from '../../data/allies';
import { storageUrl } from '../storage';

const mock = makeMockCollection<AllyRow>(MOCK_KEYS.allies, seedAllies);
const rest = restCrud<AllyRow>('allies', 'allies');

// Anchos del logo originales, por aliado (hoy en src/data/allies.ts).
const LOGO_WIDTH: Record<string, number> = {
  RAD: 200,
  TorsionX: 182,
  Milwaukee: 238,
  Gedore: 220,
};

function toUI(row: AllyRow): Ally {
  return {
    id: row.id,
    logo: storageUrl(row.logo_path),
    logoAlt: row.name,
    logoWidth: LOGO_WIDTH[row.name] ?? 200,
    title: row.title,
    description: row.description ?? '',
    cta: row.cta_label ?? '',
    href: row.cta_url ?? '#',
  };
}

export async function listPublished(): Promise<Ally[]> {
  if (DATA_SOURCE === 'mock') {
    await mockDelay();
    return mock.list()
      .filter((r) => r.published)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(toUI);
  }
  if (DATA_SOURCE === 'rest') {
    const rows = await rest.listPublic();
    return rows.map(toUI);
  }
  const sb = getSupabase();
  const { data, error } = await sb
    .from('allies').select('*').eq('published', true).order('sort_order');
  if (error) throw new Error(error.message);
  return (data as AllyRow[]).map(toUI);
}

export const adminAllies = {
  list: async (): Promise<AllyRow[]> => {
    if (DATA_SOURCE === 'mock') return mock.list();
    if (DATA_SOURCE === 'rest') return rest.listAll();
    const sb = getSupabase();
    const { data, error } = await sb.from('allies').select('*').order('sort_order');
    if (error) throw new Error(error.message);
    return (data ?? []) as AllyRow[];
  },

  getById: async (id: string): Promise<AllyRow | null> => {
    if (DATA_SOURCE === 'mock') return mock.getById(id) ?? null;
    if (DATA_SOURCE === 'rest') {
      try { return await rest.getById(id); } catch { return null; }
    }
    const sb = getSupabase();
    const { data, error } = await sb.from('allies').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as AllyRow | null) ?? null;
  },

  create: async (row: Omit<AllyRow, 'id'>): Promise<AllyRow> => {
    if (DATA_SOURCE === 'mock') return mock.create(row);
    if (DATA_SOURCE === 'rest') return rest.create(row as Partial<AllyRow>);
    const sb = getSupabase();
    const { data, error } = await sb.from('allies').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return data as AllyRow;
  },

  update: async (id: string, patch: Partial<AllyRow>): Promise<AllyRow | null> => {
    if (DATA_SOURCE === 'mock') return mock.update(id, patch) ?? null;
    if (DATA_SOURCE === 'rest') {
      try { return await rest.update(id, patch); } catch { return null; }
    }
    const sb = getSupabase();
    const { data, error } = await sb.from('allies').update(patch).eq('id', id).select('*').maybeSingle();
    if (error) throw new Error(error.message);
    return (data as AllyRow | null) ?? null;
  },

  remove: async (id: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.remove(id); return; }
    if (DATA_SOURCE === 'rest') { await rest.remove(id); return; }
    const sb = getSupabase();
    const { error } = await sb.from('allies').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  reorder: async (ids: string[]): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.reorder(ids); return; }
    if (DATA_SOURCE === 'rest') { await rest.reorder(ids); return; }
    const sb = getSupabase();
    await Promise.all(
      ids.map((id, i) => sb.from('allies').update({ sort_order: (i + 1) * 10 }).eq('id', id)),
    );
  },

  setPublished: async (id: string, published: boolean): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.setPublished(id, published); return; }
    if (DATA_SOURCE === 'rest') { await rest.setPublished(id, published); return; }
    const sb = getSupabase();
    const { error } = await sb.from('allies').update({ published }).eq('id', id);
    if (error) throw new Error(error.message);
  },
};
