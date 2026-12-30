import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import { seedCases, seedCaseCategories } from './_mock/seed';
import { restCrud } from './_rest/crud';
import type { CaseRow, CaseCategoryRow } from '../../types/database';
import type { ClientCase, CaseCategory, CaseChip } from '../../data/cases';

const mockCases      = makeMockCollection<CaseRow>(MOCK_KEYS.cases, seedCases);
const mockCategories = makeMockCollection<CaseCategoryRow>(MOCK_KEYS.case_categories, seedCaseCategories);

const restCases = restCrud<CaseRow>('cases', 'cases');
const restCaseCats = restCrud<CaseCategoryRow>('case-categories', 'case-categories');

function toCategory(slug: string | undefined): Exclude<CaseCategory, 'todos'> {
  if (slug === 'mineria' || slug === 'ingenieria' || slug === 'energia') return slug;
  return 'mineria';
}

export async function listPublished(): Promise<{
  clients: ClientCase[];
  chips: CaseChip[];
}> {
  let rows: CaseRow[];
  let cats: CaseCategoryRow[];
  if (DATA_SOURCE === 'mock') {
    await mockDelay();
    rows = mockCases.list().filter((r) => r.published).sort((a, b) => a.sort_order - b.sort_order);
    cats = mockCategories.list().filter((c) => c.published).sort((a, b) => a.sort_order - b.sort_order);
  } else if (DATA_SOURCE === 'rest') {
    [rows, cats] = await Promise.all([restCases.listPublic(), restCaseCats.listPublic()]);
  } else {
    const sb = getSupabase();
    const [cr, cc] = await Promise.all([
      sb.from('cases').select('*').eq('published', true).order('sort_order'),
      sb.from('case_categories').select('*').eq('published', true).order('sort_order'),
    ]);
    if (cr.error) throw new Error(cr.error.message);
    if (cc.error) throw new Error(cc.error.message);
    rows = cr.data as CaseRow[];
    cats = cc.data as CaseCategoryRow[];
  }

  const catById = new Map(cats.map((c) => [c.id, c]));
  const clients: ClientCase[] = rows.map((r) => ({
    name: r.client_name,
    sector: r.sector ?? '',
    category: toCategory(r.category_id ? catById.get(r.category_id)?.slug : undefined),
  }));

  const counts: Record<Exclude<CaseCategory, 'todos'>, number> = {
    mineria: 0, ingenieria: 0, energia: 0,
  };
  for (const c of clients) counts[c.category]++;

  const chips: CaseChip[] = [
    { id: 'todos',      label: 'Todos', count: clients.length },
    { id: 'mineria',    label: cats.find((c) => c.slug === 'mineria')?.name    ?? 'Minería y OEM',               count: counts.mineria },
    { id: 'ingenieria', label: cats.find((c) => c.slug === 'ingenieria')?.name ?? 'Ingeniería y montaje',        count: counts.ingenieria },
    { id: 'energia',    label: cats.find((c) => c.slug === 'energia')?.name    ?? 'Energía naval y transporte',  count: counts.energia },
  ];

  return { clients, chips };
}

export const adminCases = {
  list: async (): Promise<CaseRow[]> => {
    if (DATA_SOURCE === 'mock') return mockCases.list();
    if (DATA_SOURCE === 'rest') return restCases.listAll();
    const sb = getSupabase();
    const { data, error } = await sb.from('cases').select('*').order('sort_order');
    if (error) throw new Error(error.message);
    return (data ?? []) as CaseRow[];
  },
  getById: async (id: string): Promise<CaseRow | null> => {
    if (DATA_SOURCE === 'mock') return mockCases.getById(id) ?? null;
    if (DATA_SOURCE === 'rest') { try { return await restCases.getById(id); } catch { return null; } }
    const sb = getSupabase();
    const { data, error } = await sb.from('cases').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as CaseRow | null) ?? null;
  },
  create: async (row: Omit<CaseRow, 'id'>): Promise<CaseRow> => {
    if (DATA_SOURCE === 'mock') return mockCases.create(row);
    if (DATA_SOURCE === 'rest') return restCases.create(row as Partial<CaseRow>);
    const sb = getSupabase();
    const { data, error } = await sb.from('cases').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return data as CaseRow;
  },
  update: async (id: string, patch: Partial<CaseRow>): Promise<CaseRow | null> => {
    if (DATA_SOURCE === 'mock') return mockCases.update(id, patch) ?? null;
    if (DATA_SOURCE === 'rest') { try { return await restCases.update(id, patch); } catch { return null; } }
    const sb = getSupabase();
    const { data, error } = await sb.from('cases').update(patch).eq('id', id).select('*').maybeSingle();
    if (error) throw new Error(error.message);
    return (data as CaseRow | null) ?? null;
  },
  remove: async (id: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mockCases.remove(id); return; }
    if (DATA_SOURCE === 'rest') { await restCases.remove(id); return; }
    const sb = getSupabase();
    const { error } = await sb.from('cases').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
  reorder: async (ids: string[]): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mockCases.reorder(ids); return; }
    if (DATA_SOURCE === 'rest') { await restCases.reorder(ids); return; }
    const sb = getSupabase();
    await Promise.all(ids.map((id, i) => sb.from('cases').update({ sort_order: (i + 1) * 10 }).eq('id', id)));
  },
  setPublished: async (id: string, p: boolean): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mockCases.setPublished(id, p); return; }
    if (DATA_SOURCE === 'rest') { await restCases.setPublished(id, p); return; }
    const sb = getSupabase();
    const { error } = await sb.from('cases').update({ published: p }).eq('id', id);
    if (error) throw new Error(error.message);
  },
  categories: {
    list: async (): Promise<CaseCategoryRow[]> => {
      if (DATA_SOURCE === 'mock') return mockCategories.list();
      if (DATA_SOURCE === 'rest') return restCaseCats.listAll();
      const sb = getSupabase();
      const { data, error } = await sb.from('case_categories').select('*').order('sort_order');
      if (error) throw new Error(error.message);
      return (data ?? []) as CaseCategoryRow[];
    },
    create: async (row: Omit<CaseCategoryRow, 'id'>): Promise<CaseCategoryRow> => {
      if (DATA_SOURCE === 'mock') return mockCategories.create(row);
      if (DATA_SOURCE === 'rest') return restCaseCats.create(row as Partial<CaseCategoryRow>);
      const sb = getSupabase();
      const { data, error } = await sb.from('case_categories').insert(row).select('*').single();
      if (error) throw new Error(error.message);
      return data as CaseCategoryRow;
    },
    update: async (id: string, patch: Partial<CaseCategoryRow>): Promise<CaseCategoryRow | null> => {
      if (DATA_SOURCE === 'mock') return mockCategories.update(id, patch) ?? null;
      if (DATA_SOURCE === 'rest') { try { return await restCaseCats.update(id, patch); } catch { return null; } }
      const sb = getSupabase();
      const { data, error } = await sb.from('case_categories').update(patch).eq('id', id).select('*').maybeSingle();
      if (error) throw new Error(error.message);
      return (data as CaseCategoryRow | null) ?? null;
    },
    remove: async (id: string): Promise<void> => {
      if (DATA_SOURCE === 'mock') { mockCategories.remove(id); return; }
      if (DATA_SOURCE === 'rest') { await restCaseCats.remove(id); return; }
      const sb = getSupabase();
      const { error } = await sb.from('case_categories').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
  },
};
