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

export const adminRequests = {
  list: () => mockRequests.list().sort((a, b) =>
    (b.created_at ?? '').localeCompare(a.created_at ?? ''),
  ),
  getById: (id: string) => mockRequests.getById(id),
  itemsFor: (requestId: string) =>
    mockItems.list().filter((i) => i.request_id === requestId)
      .sort((a, b) => a.sort_order - b.sort_order),
  update: (id: string, patch: Partial<QuoteRequestRow>) => {
    const prev = mockRequests.getById(id);
    const now = new Date().toISOString();
    const nextPatch: Partial<QuoteRequestRow> = { ...patch };
    if (prev && patch.status && patch.status !== prev.status) {
      nextPatch.status_changed_at = now;
      if (prev.status === 'nueva' && patch.status !== 'nueva' && !prev.first_response_at) {
        nextPatch.first_response_at = now;
      }
    }
    return mockRequests.update(id, nextPatch);
  },
  remove: (id: string) => {
    // cascada a items
    mockItems.list()
      .filter((i) => i.request_id === id)
      .forEach((i) => mockItems.remove(i.id));
    return mockRequests.remove(id);
  },
};
