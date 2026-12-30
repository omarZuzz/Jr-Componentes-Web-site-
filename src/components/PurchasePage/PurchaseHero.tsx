import { useRef } from 'react';
import { useQuote } from '../../quote/QuoteContext';

// Hero de /compra. Mismo alto / degradados que el Hero de inicio (aspect-ratio
// 1920/900, min 520 desktop / 620 movil), contenido en flujo normal.
// TODO: subir /public/assets/banner_venta_hero.jpg. Mientras, fallback a
// hero.jpg para que la vista no quede en negro.
export default function PurchaseHero() {
  const { openQuote, setModality } = useQuote();
  const btnRef = useRef<HTMLButtonElement | null>(null);

  const askQuote = () => {
    setModality('compra');
    openQuote(btnRef.current);
  };

  return (
    <section
      aria-label="Compra de equipos con stock"
      className="relative w-full overflow-hidden jr-purchase-hero"
      style={{
        backgroundImage:
          "url('/assets/banner_venta_hero.jpg'), url('/assets/hero.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: '#141414',
        padding:
          'max(150px, calc(188 * var(--u))) 16px calc(90 * var(--u))',
      }}
    >
      {/* Degradado superior */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-0"
        style={{
          height: '30%',
          background:
            'linear-gradient(180deg, rgba(32,32,32,0.95) 0%, rgba(32,32,32,0) 100%)',
          pointerEvents: 'none',
        }}
      />
      {/* Degradado inferior */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0"
        style={{
          bottom: -1,
          height: '26%',
          background:
            'linear-gradient(180deg, rgba(32,32,32,0) 0%, rgba(32,32,32,0.75) 60%, #202020 100%)',
          pointerEvents: 'none',
        }}
      />

      <div
        className="relative mx-auto flex flex-col"
        style={{
          maxWidth: 'calc(1440 * var(--u))',
          gap: 'calc(28 * var(--u))',
        }}
      >
        <h1
          className="m-0 font-antonio font-bold text-white"
          style={{
            fontSize: 'max(36px, calc(84 * var(--u)))',
            lineHeight: 1.08,
            maxWidth: 'calc(760 * var(--u))',
          }}
        >
          STOCK DISPONIBLE PARA
          <br />
          ENTREGA INMEDIATA
        </h1>
        <p
          className="m-0 font-inter font-bold text-white"
          style={{
            fontSize: 'max(14px, calc(24 * var(--u)))',
            lineHeight: 1.4,
            maxWidth: 'calc(860 * var(--u))',
          }}
        >
          Catálogo maestro transaccional con respaldo oficial de las 6 marcas
          líderes mundiales, fichas técnicas descargables y retiro/despacho
          directo desde Antofagasta, Calama y Santiago.
        </p>

        <button
          ref={btnRef}
          type="button"
          onClick={askQuote}
          className="self-start inline-flex items-center justify-center bg-jr-red text-white font-antonio font-bold tracking-[0.02em] border-0 cursor-pointer"
          style={{
            minHeight: 'max(56px, calc(72 * var(--u)))',
            padding: '0 calc(32 * var(--u))',
            borderRadius: 'calc(16 * var(--u))',
            fontSize: 'max(20px, calc(31 * var(--u)))',
          }}
        >
          Solicitar cotización formal
        </button>
      </div>

      <style>{`
        .jr-purchase-hero {
          aspect-ratio: 1920 / 900;
          min-height: 520px;
        }
        @media (max-width: 760px) {
          .jr-purchase-hero {
            aspect-ratio: auto;
            min-height: 620px;
          }
        }
      `}</style>
    </section>
  );
}
