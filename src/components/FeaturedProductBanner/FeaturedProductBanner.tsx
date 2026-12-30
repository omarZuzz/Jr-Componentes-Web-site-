import { useRef } from 'react';
import { useProducts } from '../../lib/hooks/useLandingData';
import { useQuote } from '../../quote/QuoteContext';
import { useProductView } from '../ProductView/ProductViewContext';

type Props = {
  // Slug del producto a destacar (p. ej. "durapac-sdl-296pd"). Si no se
  // encuentra en el catalogo publicado, el banner no se renderiza.
  productId: string;
};

// Banner destacado generico. Caja oscura con logo y boton rojo a la derecha;
// imagen del producto superpuesta al centro, clickeable (abre ProductView).
// En movil la imagen pasa a flujo normal arriba de los botones.
export default function FeaturedProductBanner({ productId }: Props) {
  const { data: products = [] } = useProducts();
  const { addItem } = useQuote();
  const { openProduct } = useProductView();
  const fichaBtnRef = useRef<HTMLButtonElement | null>(null);
  const cotizarBtnRef = useRef<HTMLButtonElement | null>(null);
  const imgBtnRef = useRef<HTMLButtonElement | null>(null);

  const product = products.find((p) => p.id === productId);
  if (!product) return null;

  const descripcion = product.bannerCopy ?? product.descripcion;
  const imgAlt = `${product.nombre} ${product.modelo}`.trim();
  const brandLogo = brandLogoFor(product.marca);
  const brandName = String(product.marca);

  const openFicha = (el: HTMLElement | null) => {
    void el;
    openProduct(product.id);
  };

  return (
    <section
      aria-label={`Equipo destacado: ${imgAlt}`}
      className="px-4"
      style={{ paddingTop: 'max(120px, calc(140 * var(--u)))' }}
    >
      <div
        className="mx-auto"
        style={{ maxWidth: 'calc(1440 * var(--u))', position: 'relative' }}
      >
        {/* Imagen en flujo (solo movil) */}
        <button
          type="button"
          onClick={() => openFicha(null)}
          aria-label={`Ver ficha rápida de ${imgAlt}`}
          className="jr-featured-img-flow"
          style={{
            display: 'none',
            width: '100%',
            padding: 0,
            border: 0,
            background: 'transparent',
            cursor: 'zoom-in',
            marginBottom: 'calc(16 * var(--u))',
          }}
        >
          <img
            src={product.imagen}
            alt=""
            style={{
              width: '100%',
              maxWidth: 360,
              height: 'auto',
              display: 'block',
              margin: '0 auto',
              filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.5))',
            }}
          />
        </button>

        <div
          className="jr-featured-box"
          style={{
            position: 'relative',
            boxSizing: 'border-box',
            minHeight: 'calc(401 * var(--u))',
            backgroundImage: "url('/assets/cardbg_dark.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundColor: '#1a1a1a',
            border: '6px solid #6E6D6D',
            borderRadius: 'calc(16 * var(--u))',
            padding: 'calc(40 * var(--u)) calc(41 * var(--u)) calc(30 * var(--u))',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'stretch',
            gap: 24,
          }}
        >
          {/* Izquierda: titulo + chip modelo + descripcion + ficha */}
          <div
            style={{
              flex: '1 1 360px',
              maxWidth: 'calc(520 * var(--u))',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 'calc(14 * var(--u))',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <h3
              style={{
                margin: 0,
                fontFamily: 'Antonio, sans-serif',
                fontWeight: 700,
                fontSize: 'max(34px, calc(58 * var(--u)))',
                lineHeight: 1.1,
                color: '#ffffff',
              }}
            >
              {product.nombre.toUpperCase()}
            </h3>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 'calc(51 * var(--u))',
                padding: '0 calc(14 * var(--u))',
                border: '1px solid #6E6D6D',
                borderRadius: 'calc(16 * var(--u))',
                fontFamily: 'Antonio, sans-serif',
                fontWeight: 700,
                fontSize: 'max(20px, calc(30 * var(--u)))',
                color: '#ffffff',
              }}
            >
              {product.modelo}
            </span>
            <p
              style={{
                margin: 0,
                fontFamily: 'Inter, sans-serif',
                fontWeight: 700,
                fontSize: 'max(14px, calc(18 * var(--u)))',
                lineHeight: 1.3,
                color: '#ffffff',
              }}
            >
              {descripcion}
            </p>
            <button
              ref={fichaBtnRef}
              type="button"
              onClick={() => openFicha(fichaBtnRef.current)}
              style={{
                marginTop: 'auto',
                minHeight: 'max(44px, calc(58 * var(--u)))',
                padding: '0 calc(24 * var(--u))',
                background: '#202020',
                border: '1px solid #6E6D6D',
                borderRadius: 'calc(16 * var(--u))',
                color: '#ffffff',
                fontFamily: 'Antonio, sans-serif',
                fontWeight: 700,
                fontSize: 'max(16px, calc(22 * var(--u)))',
                letterSpacing: '0.02em',
                cursor: 'pointer',
              }}
            >
              VER FICHA RÁPIDA
            </button>
          </div>

          {/* Derecha: logo marca + cotizar */}
          <div
            className="jr-featured-right"
            style={{
              flex: '0 1 calc(380 * var(--u))',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 24,
              position: 'relative',
              zIndex: 1,
            }}
          >
            {brandLogo ? (
              <img
                src={brandLogo}
                alt={brandName}
                style={{
                  width: 'min(100%, calc(342 * var(--u)))',
                  height: 'auto',
                  marginTop: 'calc(38 * var(--u))',
                  display: 'block',
                }}
              />
            ) : (
              <span
                style={{
                  marginTop: 'calc(38 * var(--u))',
                  fontFamily: 'Antonio, sans-serif',
                  fontWeight: 700,
                  color: '#ffffff',
                  fontSize: 'max(22px, calc(36 * var(--u)))',
                }}
              >
                {brandName}
              </span>
            )}
            <button
              ref={cotizarBtnRef}
              type="button"
              onClick={() => addItem(product.id, cotizarBtnRef.current)}
              style={{
                minHeight: 'max(44px, calc(56 * var(--u)))',
                padding: '0 calc(26 * var(--u))',
                background: '#d20f32',
                border: 0,
                borderRadius: 'calc(16 * var(--u))',
                color: '#ffffff',
                fontFamily: 'Antonio, sans-serif',
                fontWeight: 700,
                fontSize: 'max(16px, calc(22 * var(--u)))',
                letterSpacing: '0.02em',
                cursor: 'pointer',
              }}
            >
              + COTIZAR EQUIPO
            </button>
          </div>
        </div>

        {/* Imagen superpuesta (desktop). En movil se oculta y aparece en flujo arriba. */}
        <button
          ref={imgBtnRef}
          type="button"
          onClick={() => openFicha(imgBtnRef.current)}
          aria-label={`Ver ficha rápida de ${imgAlt}`}
          className="jr-featured-img-abs"
          style={{
            position: 'absolute',
            left: '37.9%',
            bottom: 'calc(-68 * var(--u))',
            width: 'calc(585 * var(--u))',
            padding: 0,
            border: 0,
            background: 'transparent',
            cursor: 'zoom-in',
            zIndex: 2,
          }}
        >
          <img
            src={product.imagen}
            alt=""
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              filter: 'drop-shadow(0 24px 30px rgba(0,0,0,0.6))',
            }}
          />
        </button>
      </div>

      <style>{`
        @media (max-width: 760px) {
          .jr-featured-img-abs { display: none; }
          .jr-featured-img-flow { display: block !important; }
          .jr-featured-box { flex-direction: column; align-items: stretch; }
          .jr-featured-right { align-items: center; }
        }
      `}</style>
    </section>
  );
}

function brandLogoFor(marca: string): string | null {
  switch (marca) {
    case 'Durapac':
      return '/assets/durapac_logo.png';
    case 'RAD':
      return '/assets/logo_rad.png';
    case 'TorsionX':
      return '/assets/logo_torsionx.png';
    case 'Milwaukee':
      return '/assets/logo_milwaukee.png';
    case 'Gedore':
      return '/assets/logo_gedore.png';
    default:
      return null;
  }
}
