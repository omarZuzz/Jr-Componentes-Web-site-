import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import { seedHeroSlides } from './_mock/seed';
import { restCrud } from './_rest/crud';
import type { HeroSlideRow } from '../../types/database';

const mock = makeMockCollection<HeroSlideRow>(MOCK_KEYS.hero_slides, seedHeroSlides);
const rest = restCrud<HeroSlideRow>('hero-slides', 'hero-slides');

export async function listPublished(): Promise<HeroSlideRow[]> {
  if (DATA_SOURCE === 'mock') {
    await mockDelay();
    return mock.list().filter((r) => r.published).sort((a, b) => a.sort_order - b.sort_order);
  }
  if (DATA_SOURCE === 'rest') return rest.listPublic();
  const sb = getSupabase();
  const { data, error } = await sb
    .from('hero_slides').select('*').eq('published', true).order('sort_order');
  if (error) throw new Error(error.message);
  return (data as HeroSlideRow[]);
}

export const adminHero = {
  list: async (): Promise<HeroSlideRow[]> => {
    if (DATA_SOURCE === 'mock') return mock.list();
    if (DATA_SOURCE === 'rest') return rest.listAll();
    const sb = getSupabase();
    const { data, error } = await sb.from('hero_slides').select('*').order('sort_order');
    if (error) throw new Error(error.message);
    return (data ?? []) as HeroSlideRow[];
  },

  getById: async (id: string): Promise<HeroSlideRow | null> => {
    if (DATA_SOURCE === 'mock') return mock.getById(id) ?? null;
    if (DATA_SOURCE === 'rest') { try { return await rest.getById(id); } catch { return null; } }
    const sb = getSupabase();
    const { data, error } = await sb.from('hero_slides').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as HeroSlideRow | null) ?? null;
  },

  create: async (row: Omit<HeroSlideRow, 'id'>): Promise<HeroSlideRow> => {
    if (DATA_SOURCE === 'mock') return mock.create(row);
    if (DATA_SOURCE === 'rest') return rest.create(row as Partial<HeroSlideRow>);
    const sb = getSupabase();
    const { data, error } = await sb.from('hero_slides').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return data as HeroSlideRow;
  },

  update: async (id: string, patch: Partial<HeroSlideRow>): Promise<HeroSlideRow | null> => {
    if (DATA_SOURCE === 'mock') return mock.update(id, patch) ?? null;
    if (DATA_SOURCE === 'rest') { try { return await rest.update(id, patch); } catch { return null; } }
    const sb = getSupabase();
    const { data, error } = await sb.from('hero_slides').update(patch).eq('id', id).select('*').maybeSingle();
    if (error) throw new Error(error.message);
    return (data as HeroSlideRow | null) ?? null;
  },

  remove: async (id: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.remove(id); return; }
    if (DATA_SOURCE === 'rest') { await rest.remove(id); return; }
    const sb = getSupabase();
    const { error } = await sb.from('hero_slides').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  reorder: async (ids: string[]): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.reorder(ids); return; }
    if (DATA_SOURCE === 'rest') { await rest.reorder(ids); return; }
    const sb = getSupabase();
    await Promise.all(
      ids.map((id, i) => sb.from('hero_slides').update({ sort_order: (i + 1) * 10 }).eq('id', id)),
    );
  },

  setPublished: async (id: string, p: boolean): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mock.setPublished(id, p); return; }
    if (DATA_SOURCE === 'rest') { await rest.setPublished(id, p); return; }
    const sb = getSupabase();
    const { error } = await sb.from('hero_slides').update({ published: p }).eq('id', id);
    if (error) throw new Error(error.message);
  },
};
