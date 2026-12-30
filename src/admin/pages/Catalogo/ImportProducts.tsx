import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { adminProducts } from '../../../lib/api/products';
import type { BrandRow, ProductCategoryRow, ProductRow } from '../../../types/database';
import { parseWorkbook, type ParsedRow } from '../../lib/xlsxImport';

type Mode = 'create_only' | 'upsert';

export default function ImportProducts() {
  const navigate = useNavigate();

  const [brands, setBrands] = useState<BrandRow[]>([]);
  const [categories, setCategories] = useState<ProductCategoryRow[]>([]);
  const [existing, setExisting] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [globalErrors, setGlobalErrors] = useState<string[]>([]);
  const [parsing, setParsing] = useState(false);

  const [mode, setMode] = useState<Mode>('create_only');
  const [applying, setApplying] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [ps, bs, cs] = await Promise.all([
          adminProducts.list(),
          adminProducts.brands(),
          adminProducts.categories(),
        ]);
        if (cancelled) return;
        setExisting(ps);
        setBrands(bs);
        setCategories(cs);
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : 'Error al cargar datos');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const existingSlugs = useMemo(() => new Set(existing.map((p) => p.slug)), [existing]);

  async function onFile(file: File) {
    setParsing(true);
    setFileName(file.name);
    try {
      const { rows, globalErrors } = await parseWorkbook(file, {
        categories,
        brands,
        existingSlugs,
      });
      setRows(rows);
      setGlobalErrors(globalErrors);
      if (globalErrors.length) toast.error(globalErrors[0]);
      else if (rows.length === 0) toast.warning('La plantilla no tiene filas de datos.');
      else toast.success(`Se leyeron ${rows.length} fila(s).`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo leer el archivo.');
      setRows([]);
      setGlobalErrors(['Archivo inválido o corrupto.']);
    } finally {
      setParsing(false);
    }
  }

  const stats = useMemo(() => {
    const s = { total: rows.length, ok: 0, withErrors: 0, toCreate: 0, toUpdate: 0, skipped: 0 };
    for (const r of rows) {
      if (r.errors.length) { s.withErrors++; continue; }
      if (!r.data) continue;
      s.ok++;
      if (r.data.isUpdate) {
        if (mode === 'create_only') s.skipped++;
        else s.toUpdate++;
      } else {
        s.toCreate++;
      }
    }
    return s;
  }, [rows, mode]);

  async function apply() {
    const valid = rows.filter((r) => r.data && r.errors.length === 0);
    if (valid.length === 0) {
      toast.error('No hay filas válidas para importar.');
      return;
    }
    setApplying(true);
    setProgress({ done: 0, total: valid.length });
    let created = 0, updated = 0, skipped = 0, failed = 0;
    let nextSortOrder = Math.max(0, ...existing.map((p) => p.sort_order)) + 10;

    try {
      for (const row of valid) {
        if (!row.data) continue;
        try {
          if (row.data.isUpdate) {
            if (mode === 'create_only') { skipped++; }
            else {
              const target = existing.find((p) => p.slug === row.data!.product.slug);
              if (!target) { skipped++; }
              else {
                await adminProducts.update(target.id, row.data.product);
                updated++;
              }
            }
          } else {
            const now = new Date().toISOString();
            await adminProducts.create({
              ...row.data.product,
              datasheet_path: null,
              calibration_cert_path: null,
              sort_order: nextSortOrder,
              // Timestamps requeridos por el tipo; Supabase los sobrescribe.
              created_at: now,
              updated_at: now,
            });
            nextSortOrder += 10;
            created++;
          }
        } catch (err) {
          failed++;
          // eslint-disable-next-line no-console
          console.error('Fila', row.rowIndex, err);
        }
        setProgress((p) => (p ? { ...p, done: p.done + 1 } : p));
      }

      const parts: string[] = [];
      if (created) parts.push(`${created} creado(s)`);
      if (updated) parts.push(`${updated} actualizado(s)`);
      if (skipped) parts.push(`${skipped} omitido(s) (ya existían)`);
      if (failed) parts.push(`${failed} con error`);
      if (failed > 0) toast.error(`Importación con errores: ${parts.join(' · ')}`);
      else toast.success(`Importación completa: ${parts.join(' · ')}`);

      if (created + updated > 0) {
        setTimeout(() => navigate('/admin/catalogo'), 600);
      }
    } finally {
      setApplying(false);
      setProgress(null);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 13, color: '#A3A1A1' }}>
            <Link to="/admin/catalogo" style={{ color: '#A3A1A1', textDecoration: 'none' }}>Catálogo</Link> / <span style={{ color: '#F5F5F5' }}>Importar</span>
          </div>
          <h1 style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontWeight: 700, fontSize: 36, lineHeight: 1.05, color: '#fff' }}>
            Importar equipos desde Excel
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: '#A3A1A1', maxWidth: 720 }}>
            Carga la plantilla oficial <code style={codeInline}>plantilla_catalogo_equipos.xlsx</code>.
            Los equipos se crean como <strong>borrador</strong> — las fotos se suben manualmente en cada equipo desde el editor.
          </p>
        </div>
      </header>

      {loading ? (
        <div style={card}>Cargando marcas y categorías…</div>
      ) : (
        <>
          <section style={card}>
            <h2 style={h2}>1. Archivo</h2>
            <p style={muted}>
              Marcas y categorías deben existir antes de importar. Si ves errores de "no existe",
              créalas primero en <Link to="/admin/categorias" style={link}>Categorías</Link> y
              en Ajustes → Marcas.
            </p>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                ref={fileInput}
                type="file"
                accept=".xlsx,.xlsm,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onFile(f);
                }}
                style={{ display: 'none' }}
              />
              <button type="button" onClick={() => fileInput.current?.click()} style={buttonRed} disabled={parsing || applying}>
                {parsing ? 'Leyendo…' : 'Seleccionar archivo'}
              </button>
              {fileName && <span style={{ color: '#D6D4D4', fontSize: 13 }}>{fileName}</span>}
            </div>
            {globalErrors.length > 0 && (
              <div style={errorBox}>
                {globalErrors.map((e, i) => <div key={i}>{e}</div>)}
              </div>
            )}
          </section>

          {rows.length > 0 && (
            <>
              <section style={card}>
                <h2 style={h2}>2. Resumen</h2>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <StatChip label="Filas leídas" value={stats.total} />
                  <StatChip label="Válidas" value={stats.ok} tone="ok" />
                  <StatChip label="Con errores" value={stats.withErrors} tone={stats.withErrors ? 'err' : undefined} />
                  <StatChip label="Nuevas" value={stats.toCreate} />
                  <StatChip label={mode === 'create_only' ? 'Ya existen (se omiten)' : 'A actualizar'} value={mode === 'create_only' ? stats.skipped : stats.toUpdate} />
                </div>
                <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={radioRow}>
                    <input type="radio" checked={mode === 'create_only'} onChange={() => setMode('create_only')} />
                    <span><strong>Solo crear nuevos.</strong> Las filas cuya URL pública ya exista se omiten.</span>
                  </label>
                  <label style={radioRow}>
                    <input type="radio" checked={mode === 'upsert'} onChange={() => setMode('upsert')} />
                    <span><strong>Actualizar si existen.</strong> Si la URL pública coincide, se actualizan todos los campos de la fila (no toca las fotos).</span>
                  </label>
                </div>
              </section>

              <section style={card}>
                <h2 style={h2}>3. Vista previa</h2>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', minWidth: 900, borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead>
                      <tr style={{ textAlign: 'left', color: '#A3A1A1', fontSize: 11, letterSpacing: '0.04em' }}>
                        <th style={th}>FILA</th>
                        <th style={th}>NOMBRE</th>
                        <th style={th}>CATEGORÍA</th>
                        <th style={th}>MARCA</th>
                        <th style={th}>URL</th>
                        <th style={th}>ACCIÓN</th>
                        <th style={th}>ESTADO</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => {
                        const action = !r.data ? '—'
                          : r.data.isUpdate
                            ? (mode === 'create_only' ? 'Omitir' : 'Actualizar')
                            : 'Crear';
                        const actionColor = action === 'Crear' ? '#8DE08D'
                          : action === 'Actualizar' ? '#9CC1FF'
                          : action === 'Omitir' ? '#D6D4D4'
                          : '#A3A1A1';
                        return (
                          <tr key={r.rowIndex} style={{ borderTop: '1px solid #2F2F2F', verticalAlign: 'top' }}>
                            <td style={td}>{r.rowIndex}</td>
                            <td style={td}>{String(r.raw.name ?? '—')}</td>
                            <td style={td}>{String(r.raw.category ?? '—')}</td>
                            <td style={td}>{String(r.raw.brand ?? '—')}</td>
                            <td style={{ ...td, fontFamily: 'ui-monospace, monospace', color: '#D6D4D4' }}>
                              {r.data?.product.slug ?? String(r.raw.slug ?? '—')}
                            </td>
                            <td style={{ ...td, color: actionColor, fontWeight: 600 }}>{action}</td>
                            <td style={td}>
                              {r.errors.length === 0 && r.warnings.length === 0 && (
                                <span style={{ color: '#8DE08D' }}>OK</span>
                              )}
                              {r.errors.map((e, i) => (
                                <div key={`e${i}`} style={{ color: '#FF8A98' }}>
                                  <strong>{e.field}:</strong> {e.message}
                                </div>
                              ))}
                              {r.warnings.map((w, i) => (
                                <div key={`w${i}`} style={{ color: '#FFD230' }}>
                                  <strong>{w.field}:</strong> {w.message}
                                </div>
                              ))}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              <section style={card}>
                <h2 style={h2}>4. Aplicar</h2>
                <p style={muted}>
                  Los equipos se crean como <strong>borrador</strong>. Después de importar, abre cada equipo
                  para subir sus fotos y publicarlo.
                </p>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={apply}
                    style={{ ...buttonRed, opacity: stats.ok === 0 || applying ? 0.55 : 1, pointerEvents: stats.ok === 0 || applying ? 'none' : 'auto' }}
                  >
                    {applying ? 'Importando…' : `Importar ${stats.ok} fila(s) válida(s)`}
                  </button>
                  {progress && (
                    <span style={{ color: '#D6D4D4', fontSize: 13 }}>
                      {progress.done} / {progress.total}
                    </span>
                  )}
                </div>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}

function StatChip({ label, value, tone }: { label: string; value: number; tone?: 'ok' | 'err' }) {
  const color = tone === 'ok' ? '#8DE08D' : tone === 'err' ? '#FF8A98' : '#F5F5F5';
  return (
    <div style={{ padding: '10px 14px', background: '#262626', border: '1px solid #333', borderRadius: 10, minWidth: 130 }}>
      <div style={{ fontSize: 11, color: '#A3A1A1', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: 22, fontFamily: 'Antonio, sans-serif', fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

const card: React.CSSProperties = {
  background: '#202020',
  border: '1px solid #2F2F2F',
  borderRadius: 16,
  padding: 20,
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
};
const h2: React.CSSProperties = { margin: 0, fontFamily: 'Antonio, sans-serif', fontSize: 20, color: '#fff', fontWeight: 700 };
const muted: React.CSSProperties = { margin: 0, color: '#A3A1A1', fontSize: 13, lineHeight: 1.5 };
const th: React.CSSProperties = { padding: '10px 10px', fontWeight: 600 };
const td: React.CSSProperties = { padding: '10px 10px', color: '#D6D4D4' };
const link: React.CSSProperties = { color: '#FFD230', textDecoration: 'underline' };
const codeInline: React.CSSProperties = { background: '#2A2A2A', padding: '2px 6px', borderRadius: 4, fontSize: 12 };
const errorBox: React.CSSProperties = {
  background: 'rgba(210,15,50,0.1)',
  border: '1px solid rgba(210,15,50,0.4)',
  color: '#FF8A98',
  borderRadius: 10,
  padding: '10px 12px',
  fontSize: 13,
  marginTop: 8,
};
const radioRow: React.CSSProperties = {
  display: 'flex',
  gap: 10,
  alignItems: 'flex-start',
  color: '#D6D4D4',
  fontSize: 14,
  cursor: 'pointer',
};
const buttonRed: React.CSSProperties = {
  minHeight: 44,
  padding: '0 18px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  background: '#D20F32',
  border: 0,
  borderRadius: 12,
  color: '#fff',
  fontFamily: 'Inter, sans-serif',
  fontWeight: 700,
  fontSize: 14,
  cursor: 'pointer',
};
