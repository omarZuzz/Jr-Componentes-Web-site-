import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  statsSummary,
  statsTopProducts,
  statsByModality,
  statsByBranch,
  type StatsSummary,
  type TopProduct,
  type ByModality,
  type ByBranch,
} from '../lib/stats';

const RED = '#D20F32';
const YELLOW = '#FFD230';
const BLUE = '#9CC1FF';
const GREY_BAR = '#6E6D6D';
const GREY_TRACK = '#2A2A2A';

type Period = 7 | 30 | 90;

const EMPTY_SUMMARY: StatsSummary = {
  period_days: 30,
  total: 0,
  total_prev: 0,
  by_source: {},
  pending: 0,
  avg_response_seconds: null,
  avg_response_seconds_prev: null,
};

export default function Resumen() {
  const [period, setPeriod] = useState<Period>(30);
  const [summary, setSummary] = useState<StatsSummary>(EMPTY_SUMMARY);
  const [top, setTop] = useState<TopProduct[]>([]);
  const [byModality, setByModality] = useState<ByModality[]>([]);
  const [byBranch, setByBranch] = useState<ByBranch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const [s, t, m, b] = await Promise.all([
          statsSummary(period),
          statsTopProducts(period, 5),
          statsByModality(period),
          statsByBranch(period),
        ]);
        if (cancelled) return;
        setSummary(s);
        setTop(t);
        setByModality(m);
        setByBranch(b);
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : 'Error al cargar estadísticas');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [period]);

  const empty = !loading && summary.total === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 13, color: '#A3A1A1' }}>
            Panel / <span style={{ color: '#F5F5F5' }}>Resumen</span>
          </div>
          <h1 style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontWeight: 700, fontSize: 40, lineHeight: 1.05, color: '#fff' }}>
            Resumen
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: '#A3A1A1' }}>
            Cómo van las cotizaciones y qué equipos piden más los clientes.
          </p>
        </div>
        <div
          role="group"
          aria-label="Periodo"
          style={{ display: 'flex', gap: 4, background: '#202020', border: '1px solid #2F2F2F', borderRadius: 12, padding: 4 }}
        >
          {[7, 30, 90].map((p) => {
            const on = p === period;
            return (
              <button
                key={p}
                type="button"
                aria-pressed={on}
                onClick={() => setPeriod(p as Period)}
                style={{
                  minHeight: 36,
                  padding: '0 14px',
                  border: 0,
                  borderRadius: 9,
                  background: on ? RED : 'transparent',
                  color: on ? '#fff' : '#D6D4D4',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {p} días
              </button>
            );
          })}
        </div>
      </header>

      {loading ? (
        <div style={{ padding: 20, color: '#A3A1A1' }}>Cargando estadísticas…</div>
      ) : empty ? (
        <EmptyState />
      ) : (
        <>
          <KpiRow summary={summary} top={top} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
            <TopProductsCard rows={top} />
            <div style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <BarsCard title="Por modalidad" rows={byModality.map((r, i) => ({
                label: labelForModality(r.modality),
                value: r.requests_count,
                color: BAR_COLORS[i % BAR_COLORS.length],
              }))} />
              <BarsCard title="Por sucursal" rows={byBranch.map((r, i) => ({
                label: r.branch,
                value: r.requests_count,
                color: BAR_COLORS[i % BAR_COLORS.length],
              }))} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ---------- Sub-piezas ----------

const BAR_COLORS = [RED, YELLOW, BLUE];

function labelForModality(m: string): string {
  switch (m) {
    case 'arriendo': return 'Arriendo por días / meses';
    case 'compra':   return 'Compra directa';
    case 'servicio': return 'Calibración / servicio';
    case 'sin_definir': return 'Sin definir';
    default: return m;
  }
}

function fmtHours(seconds: number | null): string {
  if (seconds === null) return '—';
  const h = seconds / 3600;
  if (h < 1) return `${Math.max(1, Math.round(seconds / 60))} min`;
  return `${h.toFixed(1).replace('.', ',')} h`;
}

function Card({ children, redTop = false }: { children: React.ReactNode; redTop?: boolean }) {
  return (
    <div
      style={{
        background: '#202020',
        border: '1px solid #2F2F2F',
        borderRadius: 16,
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        boxShadow: redTop ? `inset 0 3px 0 ${RED}` : undefined,
      }}
    >
      {children}
    </div>
  );
}

function KpiRow({ summary, top }: { summary: StatsSummary; top: TopProduct[] }) {
  const topOne = top[0] ?? null;
  const cotizador = summary.by_source.cotizador ?? 0;
  const formulario = summary.by_source.formulario ?? 0;
  const delta =
    summary.total - summary.total_prev;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 14 }}>
      <Card redTop>
        <Eyebrow>PRODUCTO MÁS COTIZADO</Eyebrow>
        {topOne ? (
          <>
            <Figure>{topOne.name}</Figure>
            <Caption>
              {(topOne.model ?? '').trim()}
              {topOne.model ? ' · ' : ''}
              en {topOne.requests_count} solicitud{topOne.requests_count === 1 ? '' : 'es'}
            </Caption>
          </>
        ) : (
          <>
            <Figure>—</Figure>
            <Caption>Sin productos cotizados aún</Caption>
          </>
        )}
      </Card>

      <Card>
        <Eyebrow>SOLICITUDES</Eyebrow>
        <Figure>{summary.total}</Figure>
        <Caption>
          Cotizador {cotizador} · Formulario {formulario}
          {summary.total_prev > 0 ? ` · ${delta >= 0 ? '+' : ''}${delta} vs periodo previo` : ''}
        </Caption>
      </Card>

      <Card>
        <Eyebrow>SIN RESPONDER</Eyebrow>
        <Figure>{summary.pending}</Figure>
        <Caption>
          <Link to="/admin/solicitudes" style={{ color: '#FF6B7D', fontSize: 13, fontWeight: 600, textDecoration: 'underline' }}>
            Ir a la bandeja
          </Link>
        </Caption>
      </Card>

      <Card>
        <Eyebrow>TIEMPO DE RESPUESTA</Eyebrow>
        <Figure>{fmtHours(summary.avg_response_seconds)}</Figure>
        <Caption>Promedio hasta pasar a "En gestión"</Caption>
      </Card>
    </div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', color: '#A3A1A1' }}>
      {children}
    </span>
  );
}

function Figure({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ fontFamily: 'Antonio, sans-serif', fontWeight: 700, fontSize: 40, lineHeight: 1.05, color: '#fff' }}>
      {children}
    </span>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return <span style={{ fontSize: 13, color: '#B5B3B3' }}>{children}</span>;
}

function TopProductsCard({ rows }: { rows: TopProduct[] }) {
  const max = Math.max(1, ...rows.map((r) => r.requests_count));
  return (
    <section
      aria-labelledby="top-title"
      style={{
        flex: '2 1 480px',
        minWidth: 0,
        background: '#202020',
        border: '1px solid #2F2F2F',
        borderRadius: 16,
        padding: 22,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <h2 id="top-title" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Equipos más cotizados</h2>
        <span style={{ fontSize: 13, color: '#A3A1A1' }}>
          N.º de solicitudes que incluyen el equipo
        </span>
      </div>
      {rows.length === 0 ? (
        <p style={{ margin: 0, color: '#A3A1A1', fontSize: 14 }}>
          Nadie ha incluido productos en una solicitud en este periodo.
        </p>
      ) : (
        <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {rows.map((r, i) => {
            const first = i === 0;
            const width = `${Math.round((r.requests_count / max) * 100)}%`;
            return (
              <li
                key={r.product_id}
                style={{ display: 'grid', gridTemplateColumns: '28px minmax(0,1fr) 44px', alignItems: 'center', gap: 12 }}
              >
                <span style={{ fontFamily: 'Antonio, sans-serif', fontWeight: 700, fontSize: 20, color: first ? '#FF6B7D' : '#8F8D8D' }}>
                  {i + 1}
                </span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                  <span style={{ fontSize: 14, fontWeight: first ? 700 : 500, color: first ? '#fff' : '#D6D4D4' }}>
                    {r.name}{r.model ? ` ${r.model}` : ''}
                  </span>
                  <span
                    aria-hidden="true"
                    style={{ height: 10, borderRadius: 999, background: GREY_TRACK, overflow: 'hidden' }}
                  >
                    <span
                      style={{
                        display: 'block',
                        height: '100%',
                        width,
                        borderRadius: 999,
                        background: first ? RED : GREY_BAR,
                      }}
                    />
                  </span>
                </span>
                <span style={{ textAlign: 'right', fontWeight: 700, fontSize: 15 }}>{r.requests_count}</span>
              </li>
            );
          })}
        </ol>
      )}
      <Link
        to="/admin/catalogo"
        style={{
          alignSelf: 'flex-start',
          minHeight: 40,
          display: 'inline-flex',
          alignItems: 'center',
          padding: '0 14px',
          border: '1px solid #3F3F3F',
          borderRadius: 10,
          background: 'transparent',
          color: '#F5F5F5',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 600,
          fontSize: 13,
          textDecoration: 'none',
        }}
      >
        Ver catálogo
      </Link>
    </section>
  );
}

function BarsCard({
  title,
  rows,
}: {
  title: string;
  rows: Array<{ label: string; value: number; color: string }>;
}) {
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  return (
    <section
      style={{
        background: '#202020',
        border: '1px solid #2F2F2F',
        borderRadius: 16,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{title}</h2>
      {rows.length === 0 ? (
        <p style={{ margin: 0, color: '#A3A1A1', fontSize: 14 }}>Sin datos.</p>
      ) : (
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rows.map((r) => {
            const width = `${Math.round((r.value / total) * 100)}%`;
            return (
              <li key={r.label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: '#D6D4D4' }}>{r.label}</span>
                  <span style={{ fontWeight: 700 }}>{r.value}</span>
                </span>
                <span
                  aria-hidden="true"
                  style={{ height: 8, borderRadius: 999, background: GREY_TRACK, overflow: 'hidden' }}
                >
                  <span style={{ display: 'block', height: '100%', width, background: r.color, borderRadius: 999 }} />
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function EmptyState() {
  return (
    <div
      style={{
        background: '#202020',
        border: '1px dashed #2F2F2F',
        borderRadius: 16,
        padding: '40px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        textAlign: 'center',
      }}
    >
      <svg aria-hidden="true" width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#6E6D6D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 13l3-8h12l3 8v6H3z" />
        <path d="M3 13h5l1 2h6l1-2h5" />
      </svg>
      <h2 style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontSize: 26, color: '#fff' }}>
        Sin solicitudes aún
      </h2>
      <p style={{ margin: 0, fontSize: 14, color: '#A3A1A1', maxWidth: 420 }}>
        Cuando lleguen cotizaciones por el cotizador o el formulario de la landing,
        verás aquí los indicadores, los equipos más pedidos y el desempeño del equipo.
      </p>
    </div>
  );
}
