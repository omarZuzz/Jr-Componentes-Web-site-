import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { type Product } from '../../data/products';
import { useProducts } from '../../lib/hooks/useLandingData';
import { formatTorqueRange } from '../../lib/units';
import { useQuote } from '../../quote/QuoteContext';
import {
  BRANCH_LABEL,
  BRANCHES,
  MODALITIES,
  MODALITY_LABEL,
  type Branch,
  type Modality,
  type QuoteItem,
} from '../../quote/types';
import { buildWhatsAppUrl } from '../../quote/whatsapp';
import { useScrollLock } from '../../hooks/useScrollLock';
import { useUnits } from '../../units/UnitsContext';
import { useSubmitQuote } from '../../lib/hooks/useSubmitQuote';
import { adminLocations } from '../../lib/api/locations';

const SUBTITLE_TAIL = '· Certificado ISO 17025';
const GRAY = '#C1BEBE';

function deriveSubtitle(p: Product): string {
  const disp = p.disponibleArriendo
    ? 'Disponible para Arriendo / Venta'
    : 'Venta directa';
  return `${disp} ${SUBTITLE_TAIL}`;
}

export default function QuoteDrawer() {
  const {
    open,
    items,
    modality,
    branch,
    highlightKey,
    closeQuote,
    addItem: _addItem,
    removeItem,
    clear,
    setModality,
    setBranch,
  } = useQuote();
  void _addItem;

  const { data: PRODUCTS = [] } = useProducts();
  const { state: submitState, submit, reset: resetSubmit } = useSubmitQuote();

  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const titleId = useId();

  useScrollLock(open);

  // Foco al título al abrir; foco atrapado dentro del diálogo; Escape cierra.
  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    const t = window.setTimeout(() => titleRef.current?.focus(), 0);

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeQuote();
      } else if (e.key === 'Tab') {
        const root = dialogRef.current;
        if (!root) return;
        const focusables = root.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        const list = Array.from(focusables).filter(
          (el) => !el.hasAttribute('disabled'),
        );
        if (list.length === 0) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, closeQuote]);

  const resolved = useMemo(
    () =>
      items
        .map((it) => {
          const p = PRODUCTS.find((x) => x.id === it.productId);
          return p ? { item: it, product: p } : null;
        })
        .filter((x): x is { item: QuoteItem; product: Product } => x !== null),
    [items, PRODUCTS],
  );

  const wspUrl = useMemo(
    () => buildWhatsAppUrl(items, modality, branch, PRODUCTS),
    [items, modality, branch, PRODUCTS],
  );

  // Resuelve la sede elegida (branch) al location_id correspondiente,
  // emparejando por nombre de ciudad. En modo mock se consulta la coleccion
  // local; en modo supabase la tabla locations.
  const resolveLocationId = (b: Branch | null): string | null => {
    if (!b) return null;
    const city = BRANCH_LABEL[b];
    const found = adminLocations.list().find(
      (l) => l.city.toLowerCase() === city.toLowerCase(),
    );
    return found?.id ?? null;
  };

  const onSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const result = await submit({
        source: 'cotizador',
        modality: modality ?? null,
        location_id: resolveLocationId(branch),
        branch_name_snapshot: branch ? BRANCH_LABEL[branch] : null,
        rut: String(fd.get('rut') ?? '').trim() || null,
        name_role: String(fd.get('nombre') ?? '').trim(),
        phone: String(fd.get('telefono') ?? '').trim() || null,
        email: String(fd.get('correo') ?? '').trim(),
        subject: modality ? MODALITY_LABEL[modality] : null,
        details: String(fd.get('detalle') ?? '').trim() || null,
        website: String(fd.get('website') ?? ''),
        items: resolved.map(({ item, product }, i) => ({
          product_id: item.productId,
          product_name: `${product.nombre} ${product.modelo}`.trim(),
          sort_order: i,
        })),
      });
      if (result.ok) {
        setSubmitted(true);
        clear();
      }
    },
    [submit, modality, branch, resolved, clear],
  );

  const clearError = () => {
    if (submitState.kind === 'error') resetSubmit();
  };
  const submitting = submitState.kind === 'submitting';
  const errored = submitState.kind === 'error';

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[90] flex justify-end"
      style={{ background: 'rgba(32,32,32,0.92)' }}
      ref={dialogRef}
    >
      {/* Botón de cierre externo (izquierda del panel) */}
      <button
        type="button"
        aria-label="Cerrar cotizador"
        onClick={closeQuote}
        className="absolute top-1/2 -translate-y-1/2 items-center justify-center cursor-pointer hidden min-[761px]:flex"
        style={{
          right: 'min(100%, max(520px, calc(827 * var(--u))))',
          marginRight: 16,
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: '#202020',
          border: '1px solid #5b5b5b',
          color: '#fff',
        }}
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      {/* Panel */}
      <aside
        className="jr-quote-panel relative h-full box-border overflow-y-auto"
        style={{
          width: 'min(100%, max(520px, calc(827 * var(--u))))',
          background: '#403F3F',
          borderLeft: '5px solid #6E6D6D',
          borderRadius: '24px 0 0 24px',
          animation: 'jrQuoteSlide .28s ease-out',
        }}
      >
        {/* Cabecera */}
        <header
          className="sticky top-0 z-10 flex items-center justify-between gap-4"
          style={{
            padding:
              'calc(22 * var(--u)) calc(54 * var(--u)) calc(14 * var(--u))',
            background: '#403F3F',
            borderBottom: '2px solid #6E6D6D',
          }}
        >
          <h2
            id={titleId}
            ref={titleRef}
            tabIndex={-1}
            className="m-0 font-antonio font-bold text-white outline-none"
            style={{ fontSize: 'max(26px, calc(45.7 * var(--u)))' }}
          >
            Cotizador Rápido
          </h2>
          <button
            type="button"
            aria-label="Cerrar cotizador"
            onClick={closeQuote}
            className="flex min-[761px]:hidden items-center justify-center cursor-pointer"
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: '1px solid #6E6D6D',
              background: 'rgba(32,32,32,0.6)',
              color: '#fff',
            }}
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div
          className="flex flex-col gap-u-[20]"
          style={{
            padding:
              'calc(22 * var(--u)) calc(54 * var(--u)) calc(60 * var(--u))',
          }}
        >
          {/* Lista */}
          <SelectedList
            resolved={resolved}
            highlightKey={highlightKey}
            onRemove={removeItem}
            onClear={clear}
          />

          <form
            className="flex flex-col gap-u-[20]"
            onSubmit={onSubmit}
            onChange={clearError}
            noValidate={false}
          >
            {/* Honeypot */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
            />

            {/* Modalidad */}
            <OptionGroup
              legend="1. MODALIDAD REQUERIDA *"
              options={MODALITIES.map((m) => ({
                value: m,
                label: MODALITY_LABEL[m],
              }))}
              value={modality}
              onChange={(v) => setModality(v as Modality)}
            />

            {/* Sucursal */}
            <OptionGroup
              legend="2. SUCURSAL MÁS CERCANA *"
              options={BRANCHES.map((b) => ({
                value: b,
                label: BRANCH_LABEL[b],
                icon: <PinIcon />,
              }))}
              value={branch}
              onChange={(v) => setBranch(v as Branch)}
            />

            {/* Campos */}
            <div
              className="grid gap-u-[14]"
              style={{
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
              }}
            >
              <QField
                label="RUT EMPRESA *"
                name="rut"
                required
                placeholder="XX.XXX.XXX-X"
              />
              <QField
                label="NOMBRE Y CARGO *"
                name="nombre"
                required
                placeholder="Nombre Apellido / Cargo"
              />
              <QField
                label="TELÉFONO / WHATSAPP *"
                name="telefono"
                required
                type="tel"
                placeholder="+56 9 XXXXXXX"
              />
              <QField
                label="CORREO CORPORATIVO *"
                name="correo"
                required
                type="email"
                placeholder="nombre@empresa.cl"
              />
              <div style={{ gridColumn: '1 / -1' }}>
                <QField
                  label="DETALLE DE FAENA, PLAZO DE ARRIENDO O PAR REQUERIDO (OPCIONAL)"
                  name="detalle"
                  textarea
                />
              </div>
            </div>

            {/* Botones */}
            <div
              className="flex flex-wrap gap-u-[14]"
              style={{ marginTop: 'calc(6 * var(--u))' }}
            >
              <a
                href={wspUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[220px] flex items-center justify-center gap-3 font-antonio font-bold text-white tracking-[0.02em] cursor-pointer"
                style={{
                  background: '#6E6D6D',
                  borderRadius: 14,
                  minHeight: 'max(56px, calc(75 * var(--u)))',
                  padding: '10px 20px',
                  fontSize: 'max(15px, calc(20 * var(--u)))',
                }}
              >
                <WspIcon />
                ENVIAR A WHATSAPP TÉCNICO
              </a>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 min-w-[220px] flex items-center justify-center gap-3 font-antonio font-bold text-white tracking-[0.02em] border-0 cursor-pointer"
                style={{
                  background: '#D20F32',
                  borderRadius: 14,
                  minHeight: 'max(56px, calc(75 * var(--u)))',
                  padding: '10px 20px',
                  fontSize: 'max(15px, calc(20 * var(--u)))',
                  opacity: submitting ? 0.7 : 1,
                }}
              >
                {submitting ? 'ENVIANDO…' : 'ENVIAR SOLICITUD DE COTIZACIÓN / RESERVA'}
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
            </div>

            {submitted && !errored && (
              <p
                role="status"
                aria-live="polite"
                className="m-0 font-inter font-bold text-white"
                style={{
                  border: '2px solid #FFD230',
                  borderRadius: 12,
                  padding: '14px 18px',
                  background: 'rgba(255,210,48,0.08)',
                }}
              >
                Solicitud enviada. Un ingeniero de aplicación te contactará
                pronto.
              </p>
            )}

            {errored && (
              <p
                role="alert"
                aria-live="assertive"
                className="m-0 font-inter text-white flex flex-wrap items-center justify-between gap-3"
                style={{
                  border: '2px solid #FF6B7D',
                  borderRadius: 12,
                  padding: '12px 16px',
                  background: 'rgba(210,15,50,0.10)',
                  fontSize: 14,
                }}
              >
                <span>{submitState.kind === 'error' && submitState.message} Prueba enviar por WhatsApp.</span>
                <a
                  href={wspUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline"
                  style={{ color: '#FFD230' }}
                >
                  Abrir WhatsApp
                </a>
              </p>
            )}
          </form>
        </div>
      </aside>

      <style>{`
        @keyframes jrQuoteSlide {
          from { transform: translateX(24px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .jr-quote-panel { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

// -------------------- Sub-piezas --------------------

function SelectedList({
  resolved,
  highlightKey,
  onRemove,
  onClear,
}: {
  resolved: { item: QuoteItem; product: Product }[];
  highlightKey: string | null;
  onRemove: (key: string) => void;
  onClear: () => void;
}) {
  const hasItems = resolved.length > 0;
  return (
    <section
      aria-label="Equipos o servicios seleccionados"
      style={{
        background: '#202020',
        border: '2px solid #6E6D6D',
        borderRadius: 16,
        padding: 'calc(16 * var(--u)) calc(18 * var(--u))',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h3
          className="m-0 font-inter font-bold"
          style={{
            color: GRAY,
            fontSize: 'max(11px, calc(13 * var(--u)))',
            letterSpacing: '0.04em',
          }}
        >
          EQUIPOS / SERVICIOS SELECCIONADOS EN TU SOLICITUD
        </h3>
        {hasItems && (
          <button
            type="button"
            onClick={onClear}
            className="bg-transparent border-0 cursor-pointer font-inter font-bold"
            style={{
              color: '#FF6B7D',
              fontSize: 'max(12px, calc(13 * var(--u)))',
            }}
          >
            Limpiar lista
          </button>
        )}
      </div>

      {hasItems ? (
        <ul className="list-none m-0 p-0 flex flex-col gap-u-[8] mt-u-[12]">
          {resolved.map(({ item, product }) => (
            <QuoteRow
              key={item.key}
              item={item}
              product={product}
              highlighted={highlightKey === item.key}
              onRemove={() => onRemove(item.key)}
            />
          ))}
        </ul>
      ) : (
        <p
          className="m-0 font-inter font-medium"
          style={{
            color: GRAY,
            marginTop: 'calc(10 * var(--u))',
            fontSize: 'max(13px, calc(14 * var(--u)))',
            lineHeight: 1.45,
          }}
        >
          Aún no agregas equipos. Usa &ldquo;+ Cotizar equipo&rdquo; en el
          catálogo o describe lo que necesitas abajo.
        </p>
      )}
    </section>
  );
}

function QuoteRow({
  item,
  product,
  highlighted,
  onRemove,
}: {
  item: QuoteItem;
  product: Product;
  highlighted: boolean;
  onRemove: () => void;
}) {
  const { units } = useUnits();
  const range = formatTorqueRange(
    product.torqueMinNm,
    product.torqueMaxNm,
    units,
  );
  const subtitle = deriveSubtitle(product);
  return (
    <li
      className="flex items-center justify-between gap-3 box-border"
      style={{
        background: '#403F3F',
        borderRadius: 12,
        minHeight: 'max(72px, calc(86 * var(--u)))',
        padding: '10px 14px 10px 18px',
        border: highlighted
          ? '1px solid #D20F32'
          : '1px solid transparent',
        transition: 'border-color .25s ease',
      }}
      data-key={item.key}
    >
      <div className="flex flex-col min-w-0">
        <span
          className="font-inter font-bold text-white truncate"
          style={{ fontSize: 'max(14px, calc(16 * var(--u)))' }}
        >
          {product.nombre} {product.modelo}
          {range !== '—' ? (
            <span
              className="font-medium"
              style={{ color: GRAY, marginLeft: 8, fontSize: '0.88em' }}
            >
              · {range}
            </span>
          ) : null}
        </span>
        <span
          className="font-inter font-medium"
          style={{
            color: GRAY,
            fontSize: 'max(12px, calc(13 * var(--u)))',
            marginTop: 2,
          }}
        >
          {subtitle}
        </span>
      </div>
      <button
        type="button"
        aria-label={`Quitar ${product.nombre} ${product.modelo}`}
        onClick={onRemove}
        className="flex items-center justify-center bg-transparent border-0 cursor-pointer flex-none"
        style={{ width: 44, height: 44, borderRadius: '50%', color: '#fff' }}
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </li>
  );
}

function OptionGroup({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { value: string; label: string; icon?: React.ReactNode }[];
  value: string | null;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset
      className="m-0 p-0 border-0 flex flex-col gap-u-[10]"
    >
      <legend
        className="font-inter font-bold"
        style={{
          color: GRAY,
          fontSize: 'max(12px, calc(13 * var(--u)))',
          letterSpacing: '0.04em',
          padding: 0,
          marginBottom: 'calc(6 * var(--u))',
        }}
      >
        {legend}
      </legend>
      <div
        className="grid"
        style={{
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
          gap: 6,
        }}
      >
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className="flex items-center justify-center gap-2 cursor-pointer font-inter font-bold text-white text-center"
              style={{
                background: active ? '#D20F32' : 'rgba(32,32,32,0.92)',
                border: `1px solid ${active ? '#D20F32' : '#6E6D6D'}`,
                borderRadius: 12,
                minHeight: 'max(44px, calc(52 * var(--u)))',
                padding: '8px 14px',
                fontSize: 'max(13px, calc(14 * var(--u)))',
                lineHeight: 1.2,
                transition: 'background-color .2s ease, border-color .2s ease',
              }}
            >
              {opt.icon}
              {opt.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function QField({
  label,
  name,
  type = 'text',
  placeholder,
  required,
  textarea,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  textarea?: boolean;
}) {
  const id = useId();
  const inputStyle: React.CSSProperties = {
    background: 'rgba(32,32,32,0.92)',
    border: '1px solid #6E6D6D',
    borderRadius: 12,
    color: '#fff',
    padding: '0 14px',
    width: '100%',
    boxSizing: 'border-box',
    minHeight: 'max(44px, calc(50 * var(--u)))',
    fontFamily: 'Inter, sans-serif',
    fontSize: 'max(14px, calc(16 * var(--u)))',
    outline: 'none',
  };
  return (
    <div className="flex flex-col gap-u-[6]">
      <label
        htmlFor={id}
        className="font-inter font-bold"
        style={{
          color: GRAY,
          fontSize: 'max(12px, calc(13 * var(--u)))',
          letterSpacing: '0.04em',
        }}
      >
        {label}
      </label>
      {textarea ? (
        <textarea
          id={id}
          name={name}
          placeholder={placeholder}
          required={required}
          rows={4}
          className="jr-quote-input"
          style={{ ...inputStyle, padding: '12px 14px', minHeight: 110 }}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          placeholder={placeholder}
          required={required}
          className="jr-quote-input"
          style={inputStyle}
        />
      )}
      <style>{`
        .jr-quote-input::placeholder { color: #8F8D8D; }
        .jr-quote-input:focus { border-color: #D20F32 !important; }
      `}</style>
    </div>
  );
}

function PinIcon() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 21s-7-7.5-7-12a7 7 0 0 1 14 0c0 4.5-7 12-7 12z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  );
}

function WspIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6a11 11 0 0 1-4.3-3.8c-.3-.5-.6-1-.8-1.5-.2-.5-.1-1 .1-1.4.2-.3.4-.5.6-.6.2-.1.3-.1.4-.1h.4c.1 0 .3 0 .4.3l.6 1.3c.1.1.1.3 0 .5l-.2.3c-.1.1-.2.2-.3.4-.1.1-.2.2-.1.4.2.3.7 1.1 1.5 1.8 1 .8 1.8 1.1 2.1 1.2.1 0 .3 0 .4-.1l.5-.6c.1-.2.3-.2.5-.1l1.4.7c.2.1.4.2.5.3 0 .1 0 .5-.1 1z" />
    </svg>
  );
}
