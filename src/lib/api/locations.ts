import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import { seedLocations } from './_mock/seed';
import { restCrud } from './_rest/crud';
import type { LocationRow } from '../../types/database';
import type { Location } from '../../data/locations';

const mock = makeMockCollection<LocationRow>(MOCK_KEYS.locations, seedLocations);
const rest = restCrud<LocationRow>('locations', 'locations');

function toUI(row: LocationRow): Location {
  return {
    city: row.city,
    address: row.address ?? '',
    note: row.note ?? '',
    noteHref: row.email ? `mailto:${row.email}` : undefined,
  };
}

export async function listPublished(): Promise<Location[]> {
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
    .from('locations').select('*').eq('published', true).order('sort_order');
  if (error) throw new Error(error.message);
  return (data as LocationRow[]).map(toUI);
}

export async function resolveLocationIdByCity(city: string | null | undefined): Promise<string | null> {
  const needle = (city ?? '').trim().toLowerCase();
  if (!needle) return null;
  if (DATA_SOURCE === 'mock') {
    const found = mock.list().find((l) => l.city.toLowerCase() === needle);
    return found?.id ?? null;
  }
  if (DATA_SOURCE === 'rest') {
    const rows = await rest.listAll();
    const found = rows.find((l) => l.city.toLowerCase() === needle);
    return found?.id ?? null;
  }
  const sb = getSupabase();
  const { data, error } = await sb
    .from('locations').select('id,city').ilike('city', needle).limit(1);
  if (error) throw new Error(error.message);
  const row = (data as Pick<LocationRow, 'id' | 'city'>[])[0];
  return row?.id ?? null;
}

export const adminLocations = {
  list: async (): Promise<LocationRow[]> => {
    if (DATA_SOURCE === 'mock') return mock.list();
    if (DATA_SOURCE === 'rest') return rest.listAll();
    const sb = getSupabase();
    const { data, error } = await sb.from('locations').select('*').order('sort_order');
    if (error) throw new Error(error.message);
    return (data ?? []) as LocationRow[];
  },

  getById: async (id: string): Promise<LocationRow | null> => {
    if (DATA_SOURCE === 'mock') return mock.getById(id) ?? null;
    if (DATA_SOURCE === 'rest') { try { return await rest.getById(id); } catch { return null; } }
    const sb = getSupabase();
    const { data, error } = await sb.from('locations').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as LocationRow | null) ?? null;
  },

  create: async (row: Omit<LocationRow, 'id'>): Promise<LocationRow> => {
    if (DATA_SOURCE === 'mock') return mock.create(row);
    if (DATA_SOURCE === 'rest') return rest.create(row as Partial<LocationRow>);
    const sb = getSupabase();
    const { data, error } = await sb.from('locations').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return data as LocationRow;
  },

  update: async (id: string, patch: Partial<LocationRow>): Promise<LocationRow | null> => {
    if (DATA_SOURCE === 'mock') return mock.update(id, patch) ?? null;
    if (DATA_SOURCE === 'rest') { try { return await rest.update(id, patch); } catch { return null; } }
    const sb = getSupabase();
    const { data, error } = await sb.from('locations').update(patch).eq('id', id).select('*').maybeSingle();
    if (error) throw new Error(error.message);
    return (data as LocationRow | null) ?? null;
  },

  remove: async (id: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.remove(id); return; }
    if (DATA_SOURCE === 'rest') { await rest.remove(id); return; }
    const sb = getSupabase();
    const { error } = await sb.from('locations').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  reorder: async (ids: string[]): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.reorder(ids); return; }
    if (DATA_SOURCE === 'rest') { await rest.reorder(ids); return; }
    const sb = getSupabase();
    await Promise.all(
      ids.map((id, i) => sb.from('locations').update({ sort_order: (i + 1) * 10 }).eq('id', id)),
    );
  },

  setPublished: async (id: string, p: boolean): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.setPublished(id, p); return; }
    if (DATA_SOURCE === 'rest') { await rest.setPublished(id, p); return; }
    const sb = getSupabase();
    const { error } = await sb.from('locations').update({ published: p }).eq('id', id);
    if (error) throw new Error(error.message);
  },
};
