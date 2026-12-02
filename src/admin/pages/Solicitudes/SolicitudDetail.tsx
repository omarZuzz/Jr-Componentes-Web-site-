import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';
import { adminRequests } from '../../../lib/api/requests';
import { adminProducts } from '../../../lib/api/products';
import type {
  QuoteRequestItemRow,
  QuoteRequestRow,
  QuoteStatus,
} from '../../../types/database';
import { WSP_PHONE } from '../../../quote/whatsapp';
import PageHeader, { btnGhost, btnRed } from '../../components/PageHeader';

const STATUS_LABEL: Record<QuoteStatus, string> = {
  nueva: 'Nueva',
  en_gestion: 'En gestión',
  cerrada: 'Cerrada',
};
const STATUS_COLOR: Record<QuoteStatus, string> = {
  nueva: '#FF6B7D',
  en_gestion: '#FFD230',
  cerrada: '#7DDC93',
};
const MODALITY_LABEL: Record<string, string> = {
  arriendo: 'Arriendo por días / meses',
  compra: 'Compra directa',
  servicio: 'Calibración / servicio',
};

export default function SolicitudDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [row, setRow] = useState<QuoteRequestRow | null>(null);
  const [items, setItems] = useState<QuoteRequestItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const [productsById, setProductsById] = useState<Map<string, Awaited<ReturnType<typeof adminProducts.list>>[number]>>(() => new Map());
  useEffect(() => {
    let cancelled = false;
    adminProducts.list().then((list) => {
      if (!cancelled) setProductsById(new Map(list.map((p) => [p.id, p])));
    }).catch(() => { /* enlace a catálogo es cosmético */ });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const [r, its] = await Promise.all([
          adminRequests.getById(id),
          adminRequests.itemsFor(id),
        ]);
        if (cancelled) return;
        setRow(r);
        setItems(its);
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : 'Error al cargar la solicitud');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, tick]);

  const [notes, setNotes] = useState<string>('');
  useEffect(() => { setNotes(row?.admin_notes ?? ''); }, [row?.id]);

  if (loading) {
    return (
      <div style={{ padding: 20, color: '#A3A1A1' }}>Cargando solicitud…</div>
    );
  }

  if (!row) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <PageHeader
          breadcrumb={[{ label: 'Gestión', children: 'Gestión' }, { label: 'Solicitudes', children: 'Solicitudes' }, { label: 'Detalle', children: 'Detalle' }]}
          title="Solicitud no encontrada"
          description="Puede que haya sido eliminada o el enlace sea viejo."
        />
        <Link to="/admin/solicitudes" style={btnGhost}>Volver a la bandeja</Link>
      </div>
    );
  }

  async function setStatus(next: QuoteStatus) {
    try {
      const updated = await adminRequests.update(row!.id, { status: next });
      if (updated) {
        toast.success(`Estado actualizado a “${STATUS_LABEL[next]}”`);
        refresh();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo actualizar');
    }
  }

  async function saveNotes() {
    try {
      await adminRequests.update(row!.id, { admin_notes: notes });
      toast.success('Notas guardadas');
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudieron guardar las notas');
    }
  }

  async function remove() {
    if (!window.confirm('¿Eliminar esta solicitud? No se puede deshacer.')) return;
    try {
      await adminRequests.remove(row!.id);
      toast.success('Solicitud eliminada');
      navigate('/admin/solicitudes', { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo eliminar');
    }
  }

  const wspText = buildWspMessage(row, items);
  const wspTarget = (row.phone?.replace(/[^+\d]/g, '') || WSP_PHONE).replace(/^\+/, '');
  const wspUrl = `https://wa.me/${wspTarget}?text=${encodeURIComponent(wspText)}`;
  const mailUrl = `mailto:${row.email}?subject=${encodeURIComponent('Tu solicitud a JR Componentes')}&body=${encodeURIComponent(buildEmailBody(row, items))}`;
  const canGoToEnGestion = row.status === 'nueva';
  const canClose = row.status !== 'cerrada';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        breadcrumb={[
          { label: 'Gestión', children: 'Gestión' },
          { label: 'Solicitudes', children: 'Solicitudes' },
          { label: 'Detalle', children: row.name_role },
        ]}
        title={row.name_role}
        description={`${row.source === 'cotizador' ? 'Cotizador' : 'Formulario'} · hace ${formatDistanceToNow(new Date(row.created_at), { locale: es })} · ${format(new Date(row.created_at), "d 'de' MMMM yyyy, HH:mm", { locale: es })}`}
        actions={
          <>
            <a href={wspUrl} target="_blank" rel="noopener noreferrer" style={{ ...btnGhost, borderColor: '#17D82F', color: '#17D82F' }}>
              Responder por WhatsApp
            </a>
            <a href={mailUrl} style={btnGhost}>Responder por correo</a>
            {canGoToEnGestion && (
              <button type="button" onClick={() => setStatus('en_gestion')} style={btnRed}>Marcar en gestión</button>
            )}
            {!canGoToEnGestion && canClose && (
              <button type="button" onClick={() => setStatus('cerrada')} style={btnRed}>Marcar como cerrada</button>
            )}
          </>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', gap: 22, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Panel title="DATOS DEL CLIENTE">
            <Grid>
              <Field label="Nombre y cargo" value={row.name_role} />
              <Field label="Correo" value={<a href={`mailto:${row.email}`} style={{ color: '#FF6B7D' }}>{row.email}</a>} />
              <Field label="Teléfono / WhatsApp" value={row.phone || '—'} />
              <Field label="RUT" value={row.rut || '—'} />
              <Field label="Empresa" value={row.company || '—'} />
              <Field label="Región / Ciudad" value={[row.region, row.city].filter(Boolean).join(' · ') || '—'} />
            </Grid>
          </Panel>

          <Panel title="SOLICITUD">
            <Grid>
              <Field label="Modalidad" value={row.modality ? MODALITY_LABEL[row.modality] ?? row.modality : '—'} />
              <Field label="Sucursal" value={row.branch_name_snapshot || '—'} />
              <Field label="Asunto" value={row.subject || '—'} />
            </Grid>
            <div style={{ marginTop: 10 }}>
              <h4 style={{ margin: '0 0 6px', fontSize: 12, color: '#A3A1A1', letterSpacing: '0.04em' }}>EQUIPOS PEDIDOS</h4>
              {items.length === 0 ? (
                <p style={{ margin: 0, color: '#8F8D8D', fontSize: 13 }}>El cliente no agregó equipos a la solicitud.</p>
              ) : (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {items.map((it) => {
                    const linked = it.product_id ? productsById.get(it.product_id) : null;
                    return (
                      <li key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: '#262626', borderRadius: 10 }}>
                        <span style={{ flex: 1, color: '#F5F5F5', fontWeight: 600, fontSize: 14 }}>
                          {it.product_name_snapshot}
                        </span>
                        {linked ? (
                          <Link to={`/admin/catalogo/${linked.id}`} style={{ color: '#FF6B7D', fontSize: 12, fontWeight: 600 }}>Ir al equipo →</Link>
                        ) : (
                          <span style={{ color: '#8F8D8D', fontSize: 12 }}>Equipo ya no existe</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            {row.details && (
              <div style={{ marginTop: 10 }}>
                <h4 style={{ margin: '0 0 6px', fontSize: 12, color: '#A3A1A1', letterSpacing: '0.04em' }}>MENSAJE DEL CLIENTE</h4>
                <p style={{ margin: 0, fontSize: 14, color: '#D6D4D4', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{row.details}</p>
              </div>
            )}
          </Panel>

          <Panel title="NOTAS INTERNAS">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={5}
              placeholder="Notas que solo ve el equipo (próximo contacto, acuerdos, etc.)"
              style={{
                width: '100%', boxSizing: 'border-box',
                background: '#161616', border: '1px solid #3A3A3A', borderRadius: 10,
                color: '#F5F5F5', padding: '10px 14px',
                fontFamily: 'Inter, sans-serif', fontSize: 14, resize: 'vertical',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" onClick={saveNotes} style={btnGhost}>Guardar notas</button>
            </div>
          </Panel>
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Panel title="ESTADO">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ fontSize: 24, fontWeight: 700, color: STATUS_COLOR[row.status], fontFamily: 'Antonio, sans-serif' }}>
                {STATUS_LABEL[row.status]}
              </span>
              {row.first_response_at && (
                <span style={{ fontSize: 12, color: '#A3A1A1' }}>
                  Primera respuesta: {format(new Date(row.first_response_at), "d/MM/yyyy HH:mm", { locale: es })}
                </span>
              )}
              {row.status_changed_at && (
                <span style={{ fontSize: 12, color: '#A3A1A1' }}>
                  Último cambio: {formatDistanceToNow(new Date(row.status_changed_at), { addSuffix: true, locale: es })}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {(['nueva', 'en_gestion', 'cerrada'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  disabled={row.status === s}
                  style={{
                    padding: '10px 12px',
                    border: `1px solid ${row.status === s ? STATUS_COLOR[s] : '#3F3F3F'}`,
                    background: row.status === s ? 'rgba(210,15,50,0.12)' : 'transparent',
                    borderRadius: 10,
                    color: '#F5F5F5',
                    fontSize: 13, fontWeight: 600,
                    cursor: row.status === s ? 'default' : 'pointer',
                    opacity: row.status === s ? 0.6 : 1,
                    textAlign: 'left',
                  }}
                >
                  {STATUS_LABEL[s]}
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="PELIGRO">
            <button
              type="button"
              onClick={remove}
              style={{
                padding: '10px 12px',
                background: 'transparent',
                border: '1px solid rgba(255,107,125,0.45)',
                borderRadius: 10,
                color: '#FF6B7D', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              Eliminar solicitud
            </button>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ background: '#202020', border: '1px solid #2F2F2F', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 style={{ margin: 0, fontSize: 12, letterSpacing: '0.06em', fontWeight: 700, color: '#A3A1A1' }}>{title}</h2>
      {children}
    </section>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12 }}>
      {children}
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: '#A3A1A1', letterSpacing: '0.04em' }}>{label.toUpperCase()}</span>
      <span style={{ fontSize: 14, color: '#F5F5F5' }}>{value}</span>
    </div>
  );
}

function buildWspMessage(row: QuoteRequestRow, items: QuoteRequestItemRow[]): string {
  const lines = [`Hola ${row.name_role.split(' ')[0]}, te escribimos de JR Componentes por tu solicitud.`];
  if (items.length) {
    lines.push('', 'Equipos solicitados:');
    for (const it of items) lines.push(`• ${it.product_name_snapshot}`);
  }
  if (row.modality) lines.push('', `Modalidad: ${MODALITY_LABEL[row.modality] ?? row.modality}`);
  if (row.branch_name_snapshot) lines.push(`Sucursal: ${row.branch_name_snapshot}`);
  return lines.join('\n');
}

function buildEmailBody(row: QuoteRequestRow, items: QuoteRequestItemRow[]): string {
  return [
    `Hola ${row.name_role.split(' ')[0]},`,
    '',
    'Te escribimos por tu solicitud en jrcomponentes.cl.',
    ...(items.length ? ['', 'Equipos solicitados:', ...items.map((i) => `• ${i.product_name_snapshot}`)] : []),
    '',
    'Saludos,',
    'Equipo JR Componentes',
  ].join('\n');
}
