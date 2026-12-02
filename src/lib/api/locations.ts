import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import { seedLocations } from './_mock/seed';
import type { LocationRow } from '../../types/database';
import type { Location } from '../../data/locations';

const mock = makeMockCollection<LocationRow>(MOCK_KEYS.locations, seedLocations);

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
  const sb = getSupabase();
  const { data, error } = await sb
    .from('locations').select('*').eq('published', true).order('sort_order');
  if (error) throw new Error(error.message);
  return (data as LocationRow[]).map(toUI);
}

// Resuelve el id de una sede por nombre de ciudad, consultando la fuente real.
// En modo mock busca en la coleccion local; en modo supabase consulta la tabla
// locations. Devuelve null si no existe o si city es nulo/vacio.
export async function resolveLocationIdByCity(
  city: string | null | undefined,
): Promise<string | null> {
  const needle = (city ?? '').trim().toLowerCase();
  if (!needle) return null;
  if (DATA_SOURCE === 'mock') {
    const found = mock.list().find((l) => l.city.toLowerCase() === needle);
    return found?.id ?? null;
  }
  const sb = getSupabase();
  const { data, error } = await sb
    .from('locations')
    .select('id,city')
    .ilike('city', needle)
    .limit(1);
  if (error) throw new Error(error.message);
  const row = (data as Pick<LocationRow, 'id' | 'city'>[])[0];
  return row?.id ?? null;
}

export const adminLocations = {
  list: () => mock.list(),
  getById: (id: string) => mock.getById(id),
  create: (row: Omit<LocationRow, 'id'>) => mock.create(row),
  update: (id: string, patch: Partial<LocationRow>) => mock.update(id, patch),
  remove: (id: string) => mock.remove(id),
  reorder: (ids: string[]) => mock.reorder(ids),
  setPublished: (id: string, p: boolean) => mock.setPublished(id, p),
};
