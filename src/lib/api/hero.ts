import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import { seedHeroSlides } from './_mock/seed';
import type { HeroSlideRow } from '../../types/database';

const mock = makeMockCollection<HeroSlideRow>(MOCK_KEYS.hero_slides, seedHeroSlides);

export async function listPublished(): Promise<HeroSlideRow[]> {
  if (DATA_SOURCE === 'mock') {
    await mockDelay();
    return mock.list().filter((r) => r.published).sort((a, b) => a.sort_order - b.sort_order);
  }
  const sb = getSupabase();
  const { data, error } = await sb
    .from('hero_slides').select('*').eq('published', true).order('sort_order');
  if (error) throw new Error(error.message);
  return (data as HeroSlideRow[]);
}

export const adminHero = {
  list: () => mock.list(),
  getById: (id: string) => mock.getById(id),
  create: (row: Omit<HeroSlideRow, 'id'>) => mock.create(row),
  update: (id: string, patch: Partial<HeroSlideRow>) => mock.update(id, patch),
  remove: (id: string) => mock.remove(id),
  reorder: (ids: string[]) => mock.reorder(ids),
  setPublished: (id: string, p: boolean) => mock.setPublished(id, p),
};
