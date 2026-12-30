// Cuenta de solicitudes con status 'nueva'. En modo mock lee la coleccion
// de localStorage y se actualiza con eventos 'storage' (otra pestana) y un
// poll breve (misma pestana). En modo supabase se suscribe a
// postgres_changes de la tabla quote_requests, que la RLS filtra para
// mostrar solo a admin/editor con permisos.

import { useEffect, useState } from 'react';
import { DATA_SOURCE } from '../../lib/dataSource';
import { MOCK_KEYS } from '../../lib/api/_mock/collection';
import type { QuoteRequestRow } from '../../types/database';

function readMockCount(): number {
  if (typeof localStorage === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(MOCK_KEYS.quote_requests);
    if (!raw) return 0;
    const rows = JSON.parse(raw) as QuoteRequestRow[];
    if (!Array.isArray(rows)) return 0;
    return rows.filter((r) => r.status === 'nueva').length;
  } catch {
    return 0;
  }
}

export function useNewRequestsBadge(): number {
  const [count, setCount] = useState<number>(() =>
    DATA_SOURCE === 'mock' ? readMockCount() : 0,
  );

  useEffect(() => {
    if (DATA_SOURCE === 'mock') {
      const update = () => setCount(readMockCount());
      update();
      const onStorage = (e: StorageEvent) => {
        if (e.key === MOCK_KEYS.quote_requests) update();
      };
      window.addEventListener('storage', onStorage);
      // Poll cada 5 s por si cambian en la misma pestana (QuoteForm manda
      // solicitudes y se queda en la landing).
      const id = window.setInterval(update, 5000);
      return () => {
        window.removeEventListener('storage', onStorage);
        window.clearInterval(id);
      };
    }

    if (DATA_SOURCE === 'rest') {
      // REST: polling simple cada 30 s al endpoint /quotes/new-count.
      let cancelled = false;
      const update = async () => {
        try {
          const { httpData } = await import('../../lib/http');
          const r = await httpData<{ count: number }>('/api/quotes/new-count');
          if (!cancelled && typeof r.count === 'number') setCount(r.count);
        } catch { /* silencio */ }
      };
      update();
      const id = window.setInterval(update, 30000);
      return () => { cancelled = true; window.clearInterval(id); };
    }

    // supabase: carga inicial + subscripcion realtime
    let cancelled = false;
    let unsub: (() => void) | null = null;
    (async () => {
      const { getSupabase } = await import('../../lib/supabase');
      const sb = getSupabase();
      const { count: c } = await sb
        .from('quote_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'nueva');
      if (cancelled) return;
      if (typeof c === 'number') setCount(c);

      const channel = sb
        .channel('quote-requests-badge')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'quote_requests' },
          () => {
            sb.from('quote_requests')
              .select('*', { count: 'exact', head: true })
              .eq('status', 'nueva')
              .then(({ count: n }) => {
                if (typeof n === 'number') setCount(n);
              });
          },
        )
        .subscribe();
      unsub = () => {
        sb.removeChannel(channel);
      };
    })();
    return () => {
      cancelled = true;
      unsub?.();
    };
  }, []);

  return count;
}
