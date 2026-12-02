// Estadisticas calculadas desde las colecciones mock (localStorage).
// Devuelven EXACTAMENTE la misma forma que las funciones stats_* de Supabase
// (0005_stats.sql), para que el Resumen no cambie al conectar.

import { MOCK_KEYS } from '../../lib/api/_mock/collection';
import { seedProducts, seedProductPhotos, seedLocations } from '../../lib/api/_mock/seed';
import { DATA_SOURCE } from '../../lib/dataSource';
import { getSupabase } from '../../lib/supabase';
import type {
  QuoteRequestRow,
  QuoteRequestItemRow,
  ProductRow,
  ProductPhotoRow,
  LocationRow,
} from '../../types/database';

export type StatsSummary = {
  period_days: number;
  total: number;
  total_prev: number;
  by_source: Partial<Record<'cotizador' | 'formulario', number>>;
  pending: number;
  avg_response_seconds: number | null;
  avg_response_seconds_prev: number | null;
};

export type TopProduct = {
  product_id: string;
  name: string;
  model: string | null;
  main_photo_path: string | null;
  requests_count: number;
};

export type ByModality = { modality: string; requests_count: number };
export type ByBranch   = { location_id: string | null; branch: string; requests_count: number };

function readCollection<T>(key: string, fallback: () => T[]): T[] {
  if (typeof localStorage === 'undefined') return fallback();
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    const rows = JSON.parse(raw);
    return Array.isArray(rows) ? (rows as T[]) : fallback();
  } catch {
    return fallback();
  }
}

function msFromDays(days: number) {
  return days * 24 * 60 * 60 * 1000;
}

function avgSeconds(rows: QuoteRequestRow[]): number | null {
  const withResponse = rows.filter((r) => r.first_response_at);
  if (withResponse.length === 0) return null;
  const totalMs = withResponse.reduce((sum, r) => {
    const a = Date.parse(r.first_response_at as string);
    const b = Date.parse(r.created_at);
    return sum + Math.max(0, a - b);
  }, 0);
  return totalMs / withResponse.length / 1000;
}

export async function statsSummary(periodDays: number): Promise<StatsSummary> {
  if (DATA_SOURCE === 'supabase') {
    const sb = getSupabase();
    const { data, error } = await sb.rpc('stats_summary', { period_days: periodDays });
    if (error) throw new Error(error.message);
    const d = (data ?? {}) as Partial<StatsSummary> & { avg_response_seconds?: number | string | null; avg_response_seconds_prev?: number | string | null };
    const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
    return {
      period_days: Number(d.period_days ?? periodDays),
      total: Number(d.total ?? 0),
      total_prev: Number(d.total_prev ?? 0),
      by_source: (d.by_source ?? {}) as StatsSummary['by_source'],
      pending: Number(d.pending ?? 0),
      avg_response_seconds: num(d.avg_response_seconds),
      avg_response_seconds_prev: num(d.avg_response_seconds_prev),
    };
  }
  const requests = readCollection<QuoteRequestRow>(MOCK_KEYS.quote_requests, () => []);
  const now = Date.now();
  const since = now - msFromDays(periodDays);
  const sincePrev = now - msFromDays(periodDays * 2);

  const inRange = (r: QuoteRequestRow, from: number, to: number) => {
    const t = Date.parse(r.created_at);
    return t >= from && t < to;
  };
  const cur = requests.filter((r) => inRange(r, since, now));
  const prev = requests.filter((r) => inRange(r, sincePrev, since));

  const bySource: StatsSummary['by_source'] = {};
  for (const r of cur) bySource[r.source] = (bySource[r.source] ?? 0) + 1;

  return {
    period_days: periodDays,
    total: cur.length,
    total_prev: prev.length,
    by_source: bySource,
    pending: requests.filter((r) => r.status === 'nueva').length,
    avg_response_seconds: avgSeconds(cur),
    avg_response_seconds_prev: avgSeconds(prev),
  };
}

export async function statsTopProducts(periodDays: number, limit = 5): Promise<TopProduct[]> {
  if (DATA_SOURCE === 'supabase') {
    const sb = getSupabase();
    const { data, error } = await sb.rpc('stats_top_products', {
      period_days: periodDays,
      _limit: limit,
    });
    if (error) throw new Error(error.message);
    return (data ?? []) as TopProduct[];
  }
  const requests = readCollection<QuoteRequestRow>(MOCK_KEYS.quote_requests, () => []);
  const items = readCollection<QuoteRequestItemRow>(MOCK_KEYS.quote_request_items, () => []);
  const products = readCollection<ProductRow>(MOCK_KEYS.products, seedProducts);
  const photos = readCollection<ProductPhotoRow>(MOCK_KEYS.product_photos, seedProductPhotos);
  const since = Date.now() - msFromDays(periodDays);

  const requestById = new Map(requests.map((r) => [r.id, r]));
  const productById = new Map(products.map((p) => [p.id, p]));

  // COUNT DISTINCT request_id por producto
  const perProduct = new Map<string, Set<string>>();
  for (const it of items) {
    if (!it.product_id) continue;
    const r = requestById.get(it.request_id);
    if (!r) continue;
    if (Date.parse(r.created_at) < since) continue;
    const set = perProduct.get(it.product_id) ?? new Set<string>();
    set.add(it.request_id);
    perProduct.set(it.product_id, set);
  }

  const ranked: TopProduct[] = [];
  for (const [product_id, set] of perProduct) {
    const p = productById.get(product_id);
    if (!p) continue;
    const main =
      [...photos]
        .filter((ph) => ph.product_id === product_id)
        .sort(
          (a, b) =>
            Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order,
        )[0]?.path ?? null;
    ranked.push({
      product_id,
      name: p.name,
      model: p.model,
      main_photo_path: main,
      requests_count: set.size,
    });
  }
  ranked.sort((a, b) => b.requests_count - a.requests_count || a.name.localeCompare(b.name));
  return ranked.slice(0, limit);
}

export async function statsByModality(periodDays: number): Promise<ByModality[]> {
  if (DATA_SOURCE === 'supabase') {
    const sb = getSupabase();
    const { data, error } = await sb.rpc('stats_by_modality', { period_days: periodDays });
    if (error) throw new Error(error.message);
    return (data ?? []) as ByModality[];
  }
  const requests = readCollection<QuoteRequestRow>(MOCK_KEYS.quote_requests, () => []);
  const since = Date.now() - msFromDays(periodDays);
  const counts: Record<string, number> = {};
  for (const r of requests) {
    if (Date.parse(r.created_at) < since) continue;
    const key = r.modality ?? 'sin_definir';
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return Object.entries(counts)
    .map(([modality, requests_count]) => ({ modality, requests_count }))
    .sort((a, b) => b.requests_count - a.requests_count);
}

export async function statsByBranch(periodDays: number): Promise<ByBranch[]> {
  if (DATA_SOURCE === 'supabase') {
    const sb = getSupabase();
    const { data, error } = await sb.rpc('stats_by_branch', { period_days: periodDays });
    if (error) throw new Error(error.message);
    return (data ?? []) as ByBranch[];
  }
  const requests = readCollection<QuoteRequestRow>(MOCK_KEYS.quote_requests, () => []);
  const locations = readCollection<LocationRow>(MOCK_KEYS.locations, seedLocations);
  const locById = new Map(locations.map((l) => [l.id, l]));
  const since = Date.now() - msFromDays(periodDays);
  const counts = new Map<string, { location_id: string | null; branch: string; requests_count: number }>();
  for (const r of requests) {
    if (Date.parse(r.created_at) < since) continue;
    const loc = r.location_id ? locById.get(r.location_id) : null;
    const branch = loc?.city ?? r.branch_name_snapshot ?? 'Sin definir';
    const key = (r.location_id ?? '') + '|' + branch;
    const prev = counts.get(key) ?? { location_id: r.location_id, branch, requests_count: 0 };
    prev.requests_count++;
    counts.set(key, prev);
  }
  return [...counts.values()].sort((a, b) => b.requests_count - a.requests_count);
}
