import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import type {
  QuoteRequestRow,
  QuoteRequestItemRow,
  SubmitQuotePayload,
} from '../../types/database';

const mockRequests = makeMockCollection<QuoteRequestRow>(MOCK_KEYS.quote_requests, () => []);
const mockItems    = makeMockCollection<QuoteRequestItemRow>(MOCK_KEYS.quote_request_items, () => []);

export class QuoteSubmitError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'QuoteSubmitError';
  }
}

/**
 * Envia una solicitud de cotizacion.
 *
 * - En modo supabase llama a la RPC `submit_quote_request` y, si falla,
 *   lanza `QuoteSubmitError` para que la UI muestre el error y ofrezca
 *   WhatsApp (sin fallback silencioso).
 * - En modo mock guarda la solicitud en localStorage ("jr-mock-requests")
 *   para que el panel pueda leerla.
 */
export async function submitQuoteRequest(payload: SubmitQuotePayload): Promise<string> {
  if (payload.website && payload.website.trim() !== '') {
    throw new QuoteSubmitError('No pudimos procesar tu solicitud.');
  }

  if (DATA_SOURCE === 'mock') {
    const now = new Date().toISOString();
    const req = mockRequests.create({
      source: payload.source,
      modality: payload.modality ?? null,
      location_id: payload.location_id ?? null,
      branch_name_snapshot: payload.branch_name_snapshot ?? null,
      rut: payload.rut ?? null,
      name_role: payload.name_role,
      phone: payload.phone ?? null,
      email: payload.email,
      company: payload.company ?? null,
      region: payload.region ?? null,
      city: payload.city ?? null,
      subject: payload.subject ?? null,
      details: payload.details ?? null,
      status: 'nueva',
      admin_notes: null,
      status_changed_at: null,
      first_response_at: null,
      created_at: now,
    });
    for (const [i, it] of payload.items.entries()) {
      mockItems.create({
        request_id: req.id,
        product_id: it.product_id ?? null,
        product_name_snapshot: it.product_name,
        sort_order: it.sort_order ?? i,
        created_at: now,
      });
    }
    return req.id;
  }

  const sb = getSupabase();
  const { data, error } = await sb.rpc('submit_quote_request', {
    payload: payload as unknown as Record<string, unknown>,
  });
  if (error) throw new QuoteSubmitError(error.message, error);
  return String(data);
}

// ---- CRUD de administracion ---------------------------------------------
// En modo mock usa las colecciones en localStorage; en supabase consulta las
// tablas reales (la RLS ya autoriza SELECT/UPDATE a staff y DELETE a admin).

export const adminRequests = {
  list: async (): Promise<QuoteRequestRow[]> => {
    if (DATA_SOURCE === 'mock') {
      return mockRequests.list().sort((a, b) =>
        (b.created_at ?? '').localeCompare(a.created_at ?? ''),
      );
    }
    const sb = getSupabase();
    const { data, error } = await sb
      .from('quote_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as QuoteRequestRow[];
  },

  getById: async (id: string): Promise<QuoteRequestRow | null> => {
    if (DATA_SOURCE === 'mock') return mockRequests.getById(id) ?? null;
    const sb = getSupabase();
    const { data, error } = await sb
      .from('quote_requests').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as QuoteRequestRow | null) ?? null;
  },

  itemsFor: async (requestId: string): Promise<QuoteRequestItemRow[]> => {
    if (DATA_SOURCE === 'mock') {
      return mockItems.list()
        .filter((i) => i.request_id === requestId)
        .sort((a, b) => a.sort_order - b.sort_order);
    }
    const sb = getSupabase();
    const { data, error } = await sb
      .from('quote_request_items')
      .select('*')
      .eq('request_id', requestId)
      .order('sort_order');
    if (error) throw new Error(error.message);
    return (data ?? []) as QuoteRequestItemRow[];
  },

  // Items para un lote de solicitudes (para la bandeja: evita N+1).
  itemsForMany: async (requestIds: readonly string[]): Promise<Map<string, QuoteRequestItemRow[]>> => {
    const out = new Map<string, QuoteRequestItemRow[]>();
    if (requestIds.length === 0) return out;
    const rows: QuoteRequestItemRow[] = DATA_SOURCE === 'mock'
      ? mockItems.list().filter((i) => requestIds.includes(i.request_id))
      : await (async () => {
          const sb = getSupabase();
          const { data, error } = await sb
            .from('quote_request_items')
            .select('*')
            .in('request_id', requestIds as string[])
            .order('sort_order');
          if (error) throw new Error(error.message);
          return (data ?? []) as QuoteRequestItemRow[];
        })();
    for (const it of rows) {
      const arr = out.get(it.request_id) ?? [];
      arr.push(it);
      out.set(it.request_id, arr);
    }
    return out;
  },

  update: async (id: string, patch: Partial<QuoteRequestRow>): Promise<QuoteRequestRow | null> => {
    if (DATA_SOURCE === 'mock') {
      const prev = mockRequests.getById(id);
      const now = new Date().toISOString();
      const nextPatch: Partial<QuoteRequestRow> = { ...patch };
      if (prev && patch.status && patch.status !== prev.status) {
        nextPatch.status_changed_at = now;
        if (prev.status === 'nueva' && patch.status !== 'nueva' && !prev.first_response_at) {
          nextPatch.first_response_at = now;
        }
      }
      return mockRequests.update(id, nextPatch) ?? null;
    }
    // En supabase el trigger trg_quote_requests_status se encarga de
    // status_changed_at / first_response_at al cambiar status.
    const sb = getSupabase();
    const { data, error } = await sb
      .from('quote_requests').update(patch).eq('id', id).select('*').maybeSingle();
    if (error) throw new Error(error.message);
    return (data as QuoteRequestRow | null) ?? null;
  },

  remove: async (id: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') {
      mockItems.list()
        .filter((i) => i.request_id === id)
        .forEach((i) => mockItems.remove(i.id));
      mockRequests.remove(id);
      return;
    }
    const sb = getSupabase();
    // La FK tiene ON DELETE CASCADE; borra solo la solicitud.
    const { error } = await sb.from('quote_requests').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};
