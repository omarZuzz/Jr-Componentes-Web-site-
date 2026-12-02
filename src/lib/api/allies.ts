import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import { seedAllies } from './_mock/seed';
import type { AllyRow } from '../../types/database';
import type { Ally } from '../../data/allies';
import { storageUrl } from '../storage';

const mock = makeMockCollection<AllyRow>(MOCK_KEYS.allies, seedAllies);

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
  const sb = getSupabase();
  const { data, error } = await sb
    .from('allies').select('*').eq('published', true).order('sort_order');
  if (error) throw new Error(error.message);
  return (data as AllyRow[]).map(toUI);
}

export const adminAllies = {
  list: () => mock.list(),
  getById: (id: string) => mock.getById(id),
  create: (row: Omit<AllyRow, 'id'>) => mock.create(row),
  update: (id: string, patch: Partial<AllyRow>) => mock.update(id, patch),
  remove: (id: string) => mock.remove(id),
  reorder: (ids: string[]) => mock.reorder(ids),
  setPublished: (id: string, published: boolean) => mock.setPublished(id, published),
};
