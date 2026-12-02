import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';
import { adminRequests } from '../../../lib/api/requests';
import type {
  QuoteRequestItemRow,
  QuoteRequestRow,
  QuoteStatus,
} from '../../../types/database';
import PageHeader, { btnGhost } from '../../components/PageHeader';
import { downloadCSV } from '../../lib/csv';

type Tab = QuoteStatus;

const TAB_LABEL: Record<Tab, string> = {
  nueva: 'Nuevas',
  en_gestion: 'En gestión',
  cerrada: 'Cerradas',
};

const STATUS_COLOR: Record<Tab, string> = {
  nueva: '#FF6B7D',
  en_gestion: '#FFD230',
  cerrada: '#7DDC93',
};

export default function SolicitudesPage() {
  const [rows, setRows] = useState<QuoteRequestRow[]>([]);
  const [itemsByRequest, setItemsByRequest] = useState<Map<string, QuoteRequestItemRow[]>>(
    () => new Map(),
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await adminRequests.list();
        if (cancelled) return;
        const items = await adminRequests.itemsForMany(list.map((r) => r.id));
        if (cancelled) return;
        setRows(list);
        setItemsByRequest(items);
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : 'Error al cargar solicitudes');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const [tab, setTab] = useState<Tab>('nueva');
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { nueva: 0, en_gestion: 0, cerrada: 0 };
    for (const r of rows) c[r.status]++;
    return c;
  }, [rows]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const fromMs = from ? new Date(from + 'T00:00:00').getTime() : -Infinity;
    const toMs = to ? new Date(to + 'T23:59:59').getTime() : Infinity;
    return rows.filter((r) => {
      if (r.status !== tab) return false;
      const t = Date.parse(r.created_at);
      if (t < fromMs || t > toMs) return false;
      if (term) {
        const hay = [r.name_role, r.company, r.rut, r.email, r.branch_name_snapshot]
          .filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [rows, tab, q, from, to]);

  function exportCsv() {
    downloadCSV(
      `solicitudes-${tab}-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Fecha', 'Origen', 'Nombre y cargo', 'RUT', 'Empresa', 'Correo', 'Teléfono', 'Modalidad', 'Sucursal', 'Estado'],
      filtered.map((r) => [
        new Date(r.created_at).toISOString(),
        r.source, r.name_role, r.rut ?? '', r.company ?? '',
        r.email, r.phone ?? '', r.modality ?? '', r.branch_name_snapshot ?? '', r.status,
      ]),
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        breadcrumb={[{ label: 'Gestión', children: 'Gestión' }, { label: 'Solicitudes', children: 'Solicitudes' }]}
        title="Bandeja de solicitudes"
        description="Cotizaciones recibidas desde el cotizador y el formulario de la landing."
        actions={<button type="button" onClick={exportCsv} style={btnGhost}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F5F5F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          Exportar CSV
        </button>}
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div role="tablist" style={{ display: 'flex', gap: 4, background: '#202020', border: '1px solid #2F2F2F', borderRadius: 12, padding: 4 }}>
          {(['nueva', 'en_gestion', 'cerrada'] as const).map((id) => {
            const on = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setTab(id)}
                style={{
                  minHeight: 36, padding: '0 14px', border: 0, borderRadius: 9,
                  background: on ? '#D20F32' : 'transparent',
                  color: on ? '#fff' : '#D6D4D4',
                  fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                }}
              >
                {TAB_LABEL[id]} <span style={{ opacity: on ? 0.85 : 1, color: on ? '#fff' : '#8F8D8D' }}>{counts[id]}</span>
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 40, padding: '0 12px', background: '#202020', border: '1px solid #2F2F2F', borderRadius: 10, minWidth: 260 }}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8F8D8D" strokeWidth="2" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6.5" /><path d="M20 20l-4.8-4.8" />
            </svg>
            <input
              type="search"
              placeholder="Buscar por nombre, empresa o RUT"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              style={{ flex: 1, minWidth: 0, background: 'transparent', border: 0, outline: 'none', color: '#F5F5F5', fontSize: 14 }}
            />
          </label>
          <DateInput label="Desde" value={from} onChange={setFrom} />
          <DateInput label="Hasta" value={to} onChange={setTo} />
        </div>
      </div>

      <div style={{ background: '#202020', border: '1px solid #2F2F2F', borderRadius: 16, overflow: 'hidden' }}>
        {loading ? (
          <p style={{ margin: 0, padding: '32px 18px', color: '#A3A1A1', textAlign: 'center' }}>
            Cargando solicitudes…
          </p>
        ) : filtered.length === 0 ? (
          <p style={{ margin: 0, padding: '32px 18px', color: '#A3A1A1', textAlign: 'center' }}>
            Sin solicitudes en esta vista.
          </p>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {filtered.map((r, i) => (
              <li key={r.id} style={{ borderTop: i === 0 ? 'none' : '1px solid #2F2F2F' }}>
                <RequestRow row={r} items={itemsByRequest.get(r.id) ?? []} />
              </li>
            ))}
          </ul>
        )}
        <div style={{ padding: '14px 18px', borderTop: '1px solid #2F2F2F', fontSize: 13, color: '#A3A1A1' }}>
          {filtered.length} solicitud{filtered.length === 1 ? '' : 'es'}
        </div>
      </div>
    </div>
  );
}

function RequestRow({ row, items }: { row: QuoteRequestRow; items: QuoteRequestItemRow[] }) {
  const sourceLabel = row.source === 'cotizador' ? 'Cotizador' : 'Formulario';
  return (
    <Link
      to={`/admin/solicitudes/${row.id}`}
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 2.4fr) minmax(0, 1.4fr) minmax(0, 1.4fr) auto',
        gap: 16, padding: '14px 18px', alignItems: 'center',
        color: '#F5F5F5', textDecoration: 'none',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 700 }}>{row.name_role}</span>
        <span style={{ fontSize: 12, color: '#A3A1A1' }}>
          {row.company ? `${row.company} · ` : ''}{row.email}
        </span>
      </div>
      <div style={{ fontSize: 13, color: '#D6D4D4' }}>
        <div>{sourceLabel}</div>
        <div style={{ color: '#8F8D8D', fontSize: 12 }}>
          hace {formatDistanceToNow(new Date(row.created_at), { locale: es })}
        </div>
      </div>
      <div style={{ fontSize: 13, color: '#D6D4D4' }}>
        {items.length > 0
          ? <>{items.length} equipo{items.length === 1 ? '' : 's'}: {items.slice(0, 2).map((i) => i.product_name_snapshot).join(', ')}{items.length > 2 ? '…' : ''}</>
          : <span style={{ color: '#8F8D8D' }}>Sin equipos listados</span>}
      </div>
      <span style={{
        fontSize: 11, fontWeight: 700, color: STATUS_COLOR[row.status],
        letterSpacing: '0.04em',
      }}>
        {TAB_LABEL[row.status].toUpperCase()}
      </span>
    </Link>
  );
}

function DateInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 40, padding: '0 12px', background: '#202020', border: '1px solid #2F2F2F', borderRadius: 10 }}>
      <span style={{ fontSize: 12, color: '#8F8D8D' }}>{label}</span>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ background: 'transparent', border: 0, outline: 'none', color: '#F5F5F5', fontSize: 13, fontFamily: 'Inter, sans-serif', colorScheme: 'dark' }}
      />
    </label>
  );
}
