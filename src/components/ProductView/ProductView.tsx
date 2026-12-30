import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CATEGORIA_LABEL,
  getProductPhotos,
  getViewName,
  type Product,
} from '../../data/products';
import { formatTorqueRange, formatWeight } from '../../lib/units';
import { useProductView } from './ProductViewContext';
import { useQuote } from '../../quote/QuoteContext';
import { useScrollLock } from '../../hooks/useScrollLock';
import { useUnits } from '../../units/UnitsContext';
import { WSP_PHONE } from '../../quote/whatsapp';

const PLACEHOLDER = '[POR DEFINIR]';
const FILE_PLACEHOLDER = 'Archivo por cargar';

// Etiqueta de categoria para el breadcrumb/eyebrow. Para productos de
// levante (p. ej. cilindros Durapac) la categoria "hidraulico" del
// finder de inicio se mostraria como "Torque Hidraulico"; por eso lo
// sobreescribimos segun el grupo real del producto.
function categoryLabelFor(product: Product): string {
  if (product.group === 'levante') return 'Levante hidráulico';
  const c = product.categorias[0];
  return c ? CATEGORIA_LABEL[c] : 'Catálogo';
}

export default function ProductView() {
  const { product, closeProduct, getTriggerEl } = useProductView();
  if (!product) return null;
  return (
    <Dialog
      product={product}
      onClose={closeProduct}
      getTriggerEl={getTriggerEl}
    />
  );
}

// --- Diálogo principal ---

function Dialog({
  product,
  onClose,
  getTriggerEl,
}: {
  product: Product;
  onClose: () => void;
  getTriggerEl: () => HTMLElement | null;
}) {
  const { addItem } = useQuote();
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  useScrollLock(true);

  useEffect(() => {
    const t = window.setTimeout(() => titleRef.current?.focus(), 0);
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab') {
        const root = dialogRef.current;
        if (!root) return;
        const focusables = Array.from(
          root.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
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
  }, [onClose]);

  const onCotizar = useCallback(() => {
    // Al cerrar la vista y abrir el drawer el botón "+ COTIZAR" desaparece,
    // así que el foco de retorno del drawer debe ser la tarjeta del catálogo
    // que abrió el ProductView.
    const trigger = getTriggerEl();
    addItem(product.id, trigger);
    onClose();
  }, [addItem, product.id, onClose, getTriggerEl]);

  const [shareState, setShareState] = useState<'idle' | 'ok' | 'err'>('idle');
  const onShare = useCallback(async () => {
    const url = `${window.location.origin}/equipos/${product.id}`;
    const title = `${product.nombre} ${product.modelo} · JR Componentes`;
    try {
      // En móvil (y navegadores que soportan Share API) abre el diálogo nativo.
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share({ title, text: product.descripcion, url });
          return;
        } catch {
          // Si el usuario cancela, caemos al copiado silenciosamente.
        }
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setShareState('ok');
      window.setTimeout(() => setShareState('idle'), 1800);
    } catch {
      setShareState('err');
      window.setTimeout(() => setShareState('idle'), 2200);
    }
  }, [product.id, product.nombre, product.modelo, product.descripcion]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[95] overflow-y-auto"
      style={{
        background: '#202020',
        animation: 'jrPvEnter .3s ease-out',
      }}
    >
      {/* Barra sticky superior */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between gap-3"
        style={{
          background: 'rgba(32,32,32,0.97)',
          boxShadow: '0 6px 20px rgba(0,0,0,.45)',
          padding: '14px 24px',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 cursor-pointer font-antonio font-bold text-white"
          style={{
            background: '#403F3F',
            border: '1px solid #6E6D6D',
            borderRadius: 999,
            padding: '8px 18px',
            fontSize: 'max(14px, calc(18 * var(--u)))',
            letterSpacing: '0.02em',
          }}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2.4"
            strokeLinecap="round"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
          VOLVER AL CATÁLOGO
        </button>
        <nav
          aria-label="Ruta"
          className="font-inter font-medium text-jr-tag1 max-[760px]:hidden truncate"
          style={{ fontSize: 'max(12px, calc(14 * var(--u)))' }}
        >
          Catálogo
          <span className="mx-2 text-jr-gray">/</span>
          {categoryLabelFor(product)}
          <span className="mx-2 text-jr-gray">/</span>
          <span className="text-white">
            {product.nombre} {product.modelo}
          </span>
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onShare}
            aria-label="Copiar enlace a esta ficha"
            title="Copiar enlace a esta ficha"
            className="flex items-center gap-2 cursor-pointer font-antonio font-bold text-white"
            style={{
              background: shareState === 'ok' ? '#1F6F3A' : '#403F3F',
              border: `1px solid ${shareState === 'ok' ? '#2E9655' : '#6E6D6D'}`,
              borderRadius: 999,
              padding: '8px 16px',
              fontSize: 'max(13px, calc(16 * var(--u)))',
              letterSpacing: '0.02em',
              transition: 'background .15s ease, border-color .15s ease',
            }}
          >
            {shareState === 'ok' ? (
              <>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12l5 5 9-11" />
                </svg>
                ENLACE COPIADO
              </>
            ) : shareState === 'err' ? (
              <>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B7D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 8v5M12 17v.01" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
                NO SE PUDO COPIAR
              </>
            ) : (
              <>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
                </svg>
                COMPARTIR
              </>
            )}
          </button>
          <button
            type="button"
            aria-label="Cerrar ficha"
            onClick={onClose}
            className="flex items-center justify-center cursor-pointer"
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: '1px solid #6E6D6D',
              background: '#202020',
              color: '#fff',
            }}
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Bloque principal */}
      <div
        className="mx-auto max-w-container"
        style={{ padding: 'calc(36 * var(--u)) 24px calc(60 * var(--u))' }}
      >
        <div
          className="flex flex-wrap items-start"
          style={{ gap: 'calc(40 * var(--u))' }}
        >
          <div style={{ flex: '1 1 520px', minWidth: 'min(100%, 320px)' }}>
            <ProductGallery product={product} />
          </div>
          <div style={{ flex: '1 1 440px', minWidth: 'min(100%, 300px)' }}>
            <ProductInfo
              product={product}
              titleId={titleId}
              titleRef={titleRef}
              onCotizar={onCotizar}
            />
          </div>
        </div>

        <div style={{ marginTop: 'calc(48 * var(--u))' }}>
          <ProductTabs product={product} />
        </div>
      </div>

      <style>{`
        @keyframes jrPvEnter {
          from { transform: translateY(16px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          [role="dialog"].jr-pv, div[role="dialog"] { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

// --- Galería ---

function ProductGallery({ product }: { product: Product }) {
  const photos = useMemo(() => getProductPhotos(product), [product]);
  const total = photos.length;
  const [idx, setIdx] = useState(0);
  const touchStart = useRef<number | null>(null);

  const go = useCallback(
    (next: number) => setIdx((next + total) % total),
    [total],
  );
  const prev = () => go(idx - 1);
  const next = () => go(idx + 1);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    }
  };

  const current = photos[idx];

  return (
    <section
      aria-label="Galería del producto"
      className="flex flex-col"
      style={{ gap: 'calc(14 * var(--u))' }}
    >
      <div
        tabIndex={0}
        onKeyDown={onKey}
        onTouchStart={(e) => {
          touchStart.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchStart.current;
          const end = e.changedTouches[0]?.clientX ?? null;
          if (start !== null && end !== null) {
            const dx = end - start;
            if (Math.abs(dx) > 40) (dx > 0 ? prev : next)();
          }
          touchStart.current = null;
        }}
        className="relative outline-none focus-visible:ring-2 focus-visible:ring-jr-red"
        style={{
          borderRadius: 20,
          background: 'url(/assets/cardbg_dark.jpg) center/cover, #1a1a1a',
          aspectRatio: '1 / 1',
          maxWidth: 680,
          width: '100%',
          overflow: 'hidden',
        }}
      >
        {current?.src ? (
          <img
            src={current.src}
            alt={current.alt}
            className="w-full h-full object-contain block"
          />
        ) : (
          <GalleryPlaceholder view={getViewName(product, idx)} />
        )}

        {total > 1 && (
          <>
            <ArrowButton direction="prev" onClick={prev} />
            <ArrowButton direction="next" onClick={next} />
            <div
              aria-live="polite"
              className="absolute font-inter font-bold text-white"
              style={{
                left: '50%',
                transform: 'translateX(-50%)',
                bottom: 14,
                background: 'rgba(32,32,32,0.75)',
                border: '1px solid #6E6D6D',
                borderRadius: 999,
                padding: '4px 12px',
                fontSize: 'max(12px, calc(13 * var(--u)))',
              }}
            >
              {idx + 1} / {total}
            </div>
          </>
        )}
      </div>

      <div
        className="grid"
        style={{
          gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
          gap: 8,
          maxWidth: 680,
        }}
      >
        {photos.map((ph, i) => {
          const active = i === idx;
          return (
            <button
              key={i}
              type="button"
              aria-label={`Mostrar ${getViewName(product, i)}`}
              aria-current={active}
              onClick={() => setIdx(i)}
              className="relative cursor-pointer bg-transparent p-0"
              style={{
                aspectRatio: '1 / 1',
                borderRadius: 12,
                border: active ? '2px solid #D20F32' : '1px solid #6E6D6D',
                overflow: 'hidden',
                background:
                  'url(/assets/cardbg_dark.jpg) center/cover, #1a1a1a',
              }}
            >
              {ph.src ? (
                <img
                  src={ph.src}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-contain block"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    border: '1px dashed #6E6D6D',
                    borderRadius: 11,
                    color: '#8F8D8D',
                  }}
                >
                  <CameraIcon size={18} />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function GalleryPlaceholder({ view }: { view: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center p-6">
      <div
        className="flex items-center justify-center"
        style={{
          border: '2px dashed #6E6D6D',
          borderRadius: 20,
          padding: 'min(10%, 40px)',
          color: '#8F8D8D',
        }}
      >
        <CameraIcon size={48} />
      </div>
      <p
        className="m-0 mt-4 font-antonio font-bold"
        style={{
          color: '#C1BEBE',
          fontSize: 'max(16px, calc(22 * var(--u)))',
        }}
      >
        {view}
      </p>
      <p
        className="m-0 mt-1 font-inter"
        style={{
          color: '#8F8D8D',
          fontSize: 'max(12px, calc(13 * var(--u)))',
          fontStyle: 'italic',
        }}
      >
        {FILE_PLACEHOLDER}
      </p>
    </div>
  );
}

function ArrowButton({
  direction,
  onClick,
}: {
  direction: 'prev' | 'next';
  onClick: () => void;
}) {
  const isPrev = direction === 'prev';
  return (
    <button
      type="button"
      aria-label={isPrev ? 'Foto anterior' : 'Foto siguiente'}
      onClick={onClick}
      className="absolute top-1/2 -translate-y-1/2 flex items-center justify-center cursor-pointer"
      style={{
        [isPrev ? 'left' : 'right']: 14,
        width: 46,
        height: 46,
        borderRadius: '50%',
        background: 'rgba(32,32,32,0.75)',
        border: '1px solid #6E6D6D',
        color: '#fff',
      }}
    >
      <svg
        aria-hidden="true"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
      >
        {isPrev ? <path d="M15 6l-6 6 6 6" /> : <path d="M9 6l6 6-6 6" />}
      </svg>
    </button>
  );
}

function CameraIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 7h3l2-2h6l2 2h3v12H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

// --- Info ---

function ProductInfo({
  product,
  titleId,
  titleRef,
  onCotizar,
}: {
  product: Product;
  titleId: string;
  titleRef: React.RefObject<HTMLHeadingElement>;
  onCotizar: () => void;
}) {
  const { units, setUnits } = useUnits();
  const metric = units === 'metric';
  const torqueRange = formatTorqueRange(
    product.torqueMinNm,
    product.torqueMaxNm,
    units,
  );
  const weight = formatWeight(product.pesoKg, product.precision, units);
  const wspMsg = encodeURIComponent(
    `Hola, quisiera hablar con un especialista sobre ${product.nombre} ${product.modelo}.`,
  );

  return (
    <div className="flex flex-col" style={{ gap: 'calc(16 * var(--u))' }}>
      <span
        className="font-antonio font-bold tracking-[0.1em]"
        style={{
          color: '#FFD230',
          fontSize: 'max(12px, calc(14 * var(--u)))',
        }}
      >
        {categoryLabelFor(product).toUpperCase()}
      </span>
      <h1
        id={titleId}
        ref={titleRef}
        tabIndex={-1}
        className="m-0 font-antonio font-bold leading-[1.05] text-white outline-none"
        style={{ fontSize: 'max(30px, calc(60 * var(--u)))' }}
      >
        {product.nombre}
        <br />
        {product.modelo}
      </h1>

      <div className="flex flex-wrap gap-2">
        {product.chips && product.chips.length > 0 ? (
          // Chips definidos por el producto (reemplazan a los por defecto).
          product.chips.map((c, i) => (
            <Chip key={i} label={c.label} red={c.red} />
          ))
        ) : (
          <>
            {product.disponibleArriendo && (
              <Chip label="Arriendo y venta" red />
            )}
            <Chip label="Certificado ISO 17025" />
            <Chip label="NFPA 70 NEC Clase I, Div. 2" />
          </>
        )}
      </div>

      <p
        className="m-0 font-inter font-medium leading-[1.4] text-white"
        style={{ fontSize: 'max(14px, calc(16 * var(--u)))' }}
      >
        {product.descripcion}
      </p>

      {/* Datos clave */}
      <div
        className="flex items-center justify-between flex-wrap gap-y-2"
        style={{ marginTop: 'calc(6 * var(--u))' }}
      >
        <h2
          className="m-0 font-antonio font-bold text-white"
          style={{
            fontSize: 'max(16px, calc(22 * var(--u)))',
            letterSpacing: '0.04em',
          }}
        >
          DATOS CLAVE
        </h2>
        {product.hasTorqueUnits && (
          <div
            role="group"
            aria-label="Sistema de unidades"
            className="flex items-center gap-1 bg-jr-bg rounded-2xl p-[3px]"
            style={{ border: '1px solid #6E6D6D' }}
          >
            <button
              type="button"
              aria-pressed={metric}
              onClick={() => setUnits('metric')}
              className={`text-white border-0 rounded-xl px-3 min-h-[32px] font-inter font-bold cursor-pointer ${
                metric ? 'bg-jr-red' : 'bg-transparent'
              }`}
              style={{ fontSize: 'max(12px, calc(13 * var(--u)))' }}
            >
              Nm / kg
            </button>
            <button
              type="button"
              aria-pressed={!metric}
              onClick={() => setUnits('imperial')}
              className={`text-white border-0 rounded-xl px-3 min-h-[32px] font-inter font-bold cursor-pointer ${
                !metric ? 'bg-jr-red' : 'bg-transparent'
              }`}
              style={{ fontSize: 'max(12px, calc(13 * var(--u)))' }}
            >
              ft-lb
            </button>
          </div>
        )}
      </div>

      <div
        className="grid"
        style={{
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
          gap: 12,
        }}
      >
        {product.hasTorqueUnits ? (
          <>
            <DataCard label="Rango de torque" value={torqueRange} />
            <DataCard label="Drive size" value={product.driveSize} />
            <DataCard label="Velocidad / régimen" value={product.rpm} />
            <DataCard label="Precisión / peso" value={weight} />
          </>
        ) : (
          // Productos sin torque (p. ej. cilindros): usamos keySpecs del
          // catalogo; si estan vacios caemos a un mensaje "[POR DEFINIR]".
          product.keySpecs.length > 0 ? (
            product.keySpecs.map((k, i) => (
              <DataCard key={i} label={k.label} value={k.value} />
            ))
          ) : (
            <DataCard label="Especificaciones" value={PLACEHOLDER} />
          )
        )}
      </div>

      {/* Botones */}
      <div className="flex flex-wrap gap-3" style={{ marginTop: 8 }}>
        <button
          type="button"
          onClick={onCotizar}
          className="flex-1 min-w-[220px] flex items-center justify-center gap-2 font-antonio font-bold text-white tracking-[0.02em] border-0 cursor-pointer"
          style={{
            background: '#D20F32',
            borderRadius: 14,
            minHeight: 'max(52px, calc(64 * var(--u)))',
            padding: '10px 20px',
            fontSize: 'max(15px, calc(20 * var(--u)))',
          }}
        >
          + COTIZAR EQUIPO
        </button>
        <a
          href={`https://wa.me/${WSP_PHONE}?text=${wspMsg}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-w-[220px] flex items-center justify-center gap-2 font-antonio font-bold text-white tracking-[0.02em] cursor-pointer"
          style={{
            background: 'transparent',
            border: '1px solid #6E6D6D',
            borderRadius: 14,
            minHeight: 'max(52px, calc(64 * var(--u)))',
            padding: '10px 20px',
            fontSize: 'max(15px, calc(20 * var(--u)))',
          }}
        >
          HABLAR CON UN ESPECIALISTA
        </a>
      </div>
    </div>
  );
}

function Chip({ label, red }: { label: string; red?: boolean }) {
  return (
    <span
      className="inline-flex items-center font-inter font-bold"
      style={{
        border: `1px solid ${red ? '#D20F32' : '#6E6D6D'}`,
        color: '#fff',
        borderRadius: 999,
        padding: '6px 14px',
        fontSize: 'max(11px, calc(13 * var(--u)))',
        letterSpacing: '0.02em',
      }}
    >
      {label}
    </span>
  );
}

function DataCard({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: '#2A2A2A',
        borderRadius: 14,
        padding: '12px 14px',
      }}
    >
      <div
        className="font-inter font-semibold uppercase"
        style={{
          color: '#C1BEBE',
          fontSize: 'max(10px, calc(11 * var(--u)))',
          letterSpacing: '0.04em',
        }}
      >
        {label}
      </div>
      <div
        className="font-inter font-bold text-white"
        style={{ fontSize: 'max(14px, calc(18 * var(--u)))', marginTop: 4 }}
      >
        {value}
      </div>
    </div>
  );
}

// --- Tabs ---

type TabId = 'desc' | 'specs' | 'docs';
const TABS: { id: TabId; label: string }[] = [
  { id: 'desc', label: 'DESCRIPCIÓN' },
  { id: 'specs', label: 'ESPECIFICACIONES' },
  { id: 'docs', label: 'DOCUMENTOS' },
];

function ProductTabs({ product }: { product: Product }) {
  const [active, setActive] = useState<TabId>('desc');
  const btnRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    desc: null,
    specs: null,
    docs: null,
  });

  const onTabKey = (e: React.KeyboardEvent, id: TabId) => {
    const order: TabId[] = TABS.map((t) => t.id);
    const i = order.indexOf(id);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = order[(i + 1) % order.length];
      setActive(next);
      btnRefs.current[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = order[(i - 1 + order.length) % order.length];
      setActive(prev);
      btnRefs.current[prev]?.focus();
    }
  };

  return (
    <section>
      <div
        role="tablist"
        aria-label="Información del producto"
        className="flex flex-wrap"
        style={{
          borderBottom: '1px solid #6E6D6D',
          gap: 'calc(10 * var(--u))',
        }}
      >
        {TABS.map((t) => {
          const selected = active === t.id;
          return (
            <button
              key={t.id}
              ref={(el) => (btnRefs.current[t.id] = el)}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`jr-pv-panel-${t.id}`}
              id={`jr-pv-tab-${t.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(t.id)}
              onKeyDown={(e) => onTabKey(e, t.id)}
              className="bg-transparent border-0 cursor-pointer font-antonio font-bold tracking-[0.04em]"
              style={{
                color: selected ? '#fff' : '#C1BEBE',
                padding: '12px 10px',
                fontSize: 'max(14px, calc(18 * var(--u)))',
                borderBottom: `3px solid ${selected ? '#D20F32' : 'transparent'}`,
                marginBottom: -1,
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div style={{ paddingTop: 'calc(28 * var(--u))' }}>
        {TABS.map((t) => (
          <div
            key={t.id}
            role="tabpanel"
            id={`jr-pv-panel-${t.id}`}
            aria-labelledby={`jr-pv-tab-${t.id}`}
            hidden={active !== t.id}
          >
            {t.id === 'desc' && <TabDesc product={product} />}
            {t.id === 'specs' && <TabSpecs product={product} />}
            {t.id === 'docs' && <TabDocs product={product} />}
          </div>
        ))}
      </div>
    </section>
  );
}

function TabDesc({ product }: { product: Product }) {
  const hasLong = !!product.longDescription;
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
        gap: 'calc(20 * var(--u))',
      }}
    >
      <div>
        <p
          className="m-0 font-inter leading-[1.55] text-white"
          style={{ fontSize: 'max(14px, calc(16 * var(--u)))' }}
        >
          {hasLong ? product.longDescription : (
            <Placeholder text={`Descripción extendida ${PLACEHOLDER}`} />
          )}
        </p>
      </div>
      <SectionCard title="Aplicaciones">
        {product.applications && product.applications.length > 0 ? (
          <ul className="list-disc pl-5 m-0 flex flex-col gap-1">
            {product.applications.map((a, i) => (
              <li key={i} className="text-white">
                {a}
              </li>
            ))}
          </ul>
        ) : (
          <Placeholder text={`Aplicaciones ${PLACEHOLDER}`} />
        )}
      </SectionCard>
      <SectionCard title="Qué incluye">
        {product.includes && product.includes.length > 0 ? (
          <ul className="list-disc pl-5 m-0 flex flex-col gap-1">
            {product.includes.map((a, i) => (
              <li key={i} className="text-white">
                {a}
              </li>
            ))}
          </ul>
        ) : (
          <Placeholder text={`Lista de kit ${PLACEHOLDER}`} />
        )}
      </SectionCard>
    </div>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: '#2A2A2A',
        borderRadius: 14,
        padding: '16px 18px',
      }}
    >
      <h3
        className="m-0 font-antonio font-bold text-white"
        style={{
          fontSize: 'max(16px, calc(20 * var(--u)))',
          marginBottom: 10,
        }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}

function TabSpecs({ product }: { product: Product }) {
  const { units } = useUnits();
  const rows: { label: string; value: string | null | undefined }[] = [];

  if (product.hasTorqueUnits) {
    rows.push(
      {
        label: 'Rango de torque',
        value: formatTorqueRange(
          product.torqueMinNm,
          product.torqueMaxNm,
          units,
        ),
      },
      { label: 'Drive size', value: product.driveSize },
      { label: 'Velocidad / régimen', value: product.rpm },
      { label: 'Precisión', value: product.precision },
      {
        label: 'Peso',
        value: formatWeight(product.pesoKg, '', units).replace(/^ • /, ''),
      },
    );
  } else {
    // Equipos sin torque: insertamos los keySpecs en lugar de las filas
    // de torque/drive/rpm/precision.
    for (const k of product.keySpecs) {
      rows.push({ label: k.label, value: k.value });
    }
    rows.push(
      { label: 'Carrera', value: product.specs?.carrera },
      { label: 'Presión de trabajo', value: product.specs?.presionTrabajo },
      { label: 'Peso', value: product.specs?.peso },
    );
  }
  rows.push(
    { label: 'Accionamiento', value: product.specs?.accionamiento },
    {
      label: 'Certificación de seguridad',
      value: product.specs?.certificacionSeguridad,
    },
    { label: 'Calibración', value: product.specs?.calibracion },
    { label: 'Dimensiones (L × A × H)', value: product.specs?.dimensiones },
    { label: 'Consumo de aire', value: product.specs?.consumoAire },
  );

  return (
    <dl
      className="m-0"
      style={{
        border: '1px solid #6E6D6D',
        borderRadius: 16,
        overflow: 'hidden',
      }}
    >
      {rows.map((r, i) => (
        <div
          key={r.label}
          className="flex flex-wrap gap-2"
          style={{
            background: i % 2 === 0 ? '#2A2A2A' : 'transparent',
            padding: '14px 18px',
          }}
        >
          <dt
            className="font-inter font-semibold"
            style={{
              flex: '1 1 220px',
              color: '#C1BEBE',
              fontSize: 'max(13px, calc(14 * var(--u)))',
            }}
          >
            {r.label}
          </dt>
          <dd
            className="m-0 font-inter font-bold text-white"
            style={{
              flex: '1 1 220px',
              fontSize: 'max(13px, calc(15 * var(--u)))',
            }}
          >
            {r.value && r.value.trim() !== '' && r.value !== '—' ? (
              r.value
            ) : (
              <Placeholder text={PLACEHOLDER} inline />
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function TabDocs({ product }: { product: Product }) {
  const items = [
    {
      title: 'Ficha técnica (PDF)',
      url: product.datasheetUrl,
    },
    {
      title: 'Certificado de calibración ISO 17025 (PDF)',
      url: product.calibrationCertUrl,
    },
  ];
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
        gap: 12,
      }}
    >
      {items.map((it) => (
        <DocCard key={it.title} title={it.title} url={it.url ?? null} />
      ))}
    </div>
  );
}

function DocCard({ title, url }: { title: string; url: string | null }) {
  const style: React.CSSProperties = {
    background: '#2A2A2A',
    border: '1px solid #6E6D6D',
    borderRadius: 14,
    padding: '14px 16px',
    color: '#fff',
    opacity: url ? 1 : 0.8,
  };
  const body = (
    <>
      <PdfIcon />
      <div className="flex flex-col min-w-0">
        <span
          className="font-inter font-bold text-white truncate"
          style={{ fontSize: 'max(13px, calc(15 * var(--u)))' }}
        >
          {title}
        </span>
        {!url && (
          <span
            className="font-inter"
            style={{
              color: '#8F8D8D',
              fontSize: 'max(11px, calc(12 * var(--u)))',
              fontStyle: 'italic',
            }}
          >
            {FILE_PLACEHOLDER}
          </span>
        )}
      </div>
    </>
  );
  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3"
        style={style}
      >
        {body}
      </a>
    );
  }
  return (
    <div
      aria-disabled="true"
      className="flex items-center gap-3"
      style={style}
    >
      {body}
    </div>
  );
}

function PdfIcon() {
  return (
    <svg
      aria-hidden="true"
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#D20F32"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v4h4" />
      <path
        d="M9 13h1.2a1.2 1.2 0 1 1 0 2.4H9zm4 0h1.3a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1-1.5 1.5H13zm4.5 0H20v1.1h-1.7v.9H20V17h-2.5z"
        fill="#D20F32"
        stroke="none"
      />
    </svg>
  );
}

function Placeholder({ text, inline }: { text: string; inline?: boolean }) {
  return (
    <span
      style={{
        color: '#8F8D8D',
        fontStyle: 'italic',
        display: inline ? 'inline' : 'inline-block',
        border: inline ? 'none' : '1px dashed #6E6D6D',
        padding: inline ? 0 : '4px 10px',
        borderRadius: 8,
      }}
    >
      {text}
    </span>
  );
}
