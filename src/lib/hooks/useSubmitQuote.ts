import { useCallback, useState } from 'react';
import { submitQuoteRequest, QuoteSubmitError } from '../api/requests';
import { DATA_SOURCE } from '../dataSource';
import type { SubmitQuotePayload } from '../../types/database';

export type SubmitState =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'ok'; id: string }
  | { kind: 'error'; message: string };

/**
 * Hook comun para QuoteForm y QuoteDrawer.
 *
 * - Modo supabase: llama a la RPC. Si falla, deja estado 'error' con el
 *   mensaje; el componente debe mostrar el error y ofrecer WhatsApp.
 * - Modo mock: guarda en localStorage y devuelve 'ok'.
 */
export function useSubmitQuote() {
  const [state, setState] = useState<SubmitState>({ kind: 'idle' });

  const submit = useCallback(async (payload: SubmitQuotePayload) => {
    setState({ kind: 'submitting' });
    try {
      const id = await submitQuoteRequest(payload);
      setState({ kind: 'ok', id });
      return { ok: true as const, id };
    } catch (err) {
      const message =
        err instanceof QuoteSubmitError
          ? err.message
          : 'No pudimos enviar la solicitud.';
      setState({ kind: 'error', message });
      return { ok: false as const, message };
    }
  }, []);

  const reset = useCallback(() => setState({ kind: 'idle' }), []);

  return { state, submit, reset, source: DATA_SOURCE };
}
