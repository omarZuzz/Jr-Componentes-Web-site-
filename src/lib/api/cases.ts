import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import { seedCases, seedCaseCategories } from './_mock/seed';
import type { CaseRow, CaseCategoryRow } from '../../types/database';
import type { ClientCase, CaseCategory, CaseChip } from '../../data/cases';

const mockCases      = makeMockCollection<CaseRow>(MOCK_KEYS.cases, seedCases);
const mockCategories = makeMockCollection<CaseCategoryRow>(MOCK_KEYS.case_categories, seedCaseCategories);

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
    rows = mockCases.list().filter((r) => r.published)
      .sort((a, b) => a.sort_order - b.sort_order);
    cats = mockCategories.list().filter((c) => c.published)
      .sort((a, b) => a.sort_order - b.sort_order);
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
    mineria: 0,
    ingenieria: 0,
    energia: 0,
  };
  for (const c of clients) counts[c.category]++;

  const chips: CaseChip[] = [
    { id: 'todos',      label: 'Todos',                       count: clients.length },
    { id: 'mineria',    label: cats.find((c) => c.slug === 'mineria')?.name    ?? 'Minería y OEM',               count: counts.mineria },
    { id: 'ingenieria', label: cats.find((c) => c.slug === 'ingenieria')?.name ?? 'Ingeniería y montaje',        count: counts.ingenieria },
    { id: 'energia',    label: cats.find((c) => c.slug === 'energia')?.name    ?? 'Energía naval y transporte',  count: counts.energia },
  ];

  return { clients, chips };
}

export const adminCases = {
  list: () => mockCases.list(),
  getById: (id: string) => mockCases.getById(id),
  create: (row: Omit<CaseRow, 'id'>) => mockCases.create(row),
  update: (id: string, patch: Partial<CaseRow>) => mockCases.update(id, patch),
  remove: (id: string) => mockCases.remove(id),
  reorder: (ids: string[]) => mockCases.reorder(ids),
  setPublished: (id: string, p: boolean) => mockCases.setPublished(id, p),
  categories: {
    list: () => mockCategories.list(),
    create: (row: Omit<CaseCategoryRow, 'id'>) => mockCategories.create(row),
    update: (id: string, patch: Partial<CaseCategoryRow>) => mockCategories.update(id, patch),
    remove: (id: string) => mockCategories.remove(id),
  },
};
