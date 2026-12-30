import { useCallback, useRef, type KeyboardEvent } from 'react';
import { BRANDS, type Brand } from '../../data/brands';
import { useCatalog } from '../Catalog/CatalogContext';

// Carrusel de marcas oficiales. Flex horizontal con scroll-snap. La marca
// elegida se sincroniza en ambos sentidos con el select "Filtrar por marca
// oficial" del CatalogFilters via CatalogContext.
export default function BrandCarousel() {
  const { marca, setMarca } = useCatalog();
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollBy = useCallback((dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = el.clientWidth * 0.8;
    const max = el.scrollWidth - el.clientWidth;
    const current = el.scrollLeft;
    let next = current + step * dir;
    // Wrap-around en ambos extremos.
    if (dir > 0 && current >= max - 2) next = 0;
    else if (dir < 0 && current <= 2) next = max;
    el.scrollTo({ left: next, behavior: 'smooth' });
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollBy(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); scrollBy(-1); }
  };

  const onPick = (b: Brand) => {
    if (marca === b.id) setMarca('todas'); // otro clic -> deseleccionar
    else setMarca(b.id);
  };

  return (
    <section
      aria-labelledby="brand-carousel-title"
      className="px-4"
      style={{ padding: 'calc(28 * var(--u)) 16px' }}
    >
      <div className="mx-auto max-w-container flex flex-col gap-u-[20]">
        <h2
          id="brand-carousel-title"
          className="m-0 font-antonio font-bold text-white"
          style={{
            fontSize: 'max(28px, calc(75 * var(--u)))',
            lineHeight: 1.1,
          }}
        >
          FILTRAR POR MARCA OFICIAL
        </h2>

        <div
          className="jr-brand-carousel-wrap relative"
          role="region"
          aria-roledescription="carrusel"
          aria-label="Marcas oficiales"
          tabIndex={0}
          onKeyDown={onKeyDown}
        >
          <ArrowBtn dir="prev" onClick={() => scrollBy(-1)} />
          <div
            ref={trackRef}
            className="jr-brand-track flex overflow-x-auto"
            style={{
              gap: 'calc(21 * var(--u))',
              scrollSnapType: 'x mandatory',
              scrollBehavior: 'smooth',
              padding: '4px calc(40 * var(--u))',
              scrollbarWidth: 'none',
            }}
          >
            {BRANDS.map((b) => {
              const on = marca === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${on ? 'Mostrando equipos de' : 'Filtrar por'} ${b.name}`}
                  onClick={() => onPick(b)}
                  className="jr-brand-card flex-none flex flex-col items-center justify-center text-white cursor-pointer"
                  style={{
                    scrollSnapAlign: 'start',
                    width: 'max(240px, calc(344 * var(--u)))',
                    height: 'max(120px, calc(148 * var(--u)))',
                    borderRadius: 16,
                    border: `1px solid ${on ? 'rgba(210,15,50,0.65)' : '#5B5B5B'}`,
                    background: on
                      ? 'linear-gradient(200deg, #D20F32 0%, rgba(71,22,35,.6) 55%, #15181E 100%)'
                      : 'linear-gradient(200deg, rgba(210,15,50,0) 13%, rgba(21,24,30,.92) 61%)',
                    padding: 'calc(16 * var(--u))',
                    gap: 'calc(10 * var(--u))',
                  }}
                >
                  {b.logo ? (
                    <img
                      src={b.logo}
                      alt={b.name}
                      style={{
                        height: 'max(36px, calc(56 * var(--u)))',
                        width: 'auto',
                        maxWidth: '80%',
                        objectFit: 'contain',
                      }}
                    />
                  ) : (
                    <span
                      className="font-antonio font-bold"
                      style={{ fontSize: 'max(20px, calc(30 * var(--u)))' }}
                    >
                      {b.name}
                    </span>
                  )}
                  <span
                    className="font-inter"
                    style={{
                      fontWeight: 500,
                      fontSize: 'max(13px, calc(18 * var(--u)))',
                      opacity: 0.95,
                    }}
                  >
                    {on ? 'Mostrando sus equipos' : 'Ver equipos'}
                  </span>
                </button>
              );
            })}
          </div>
          <ArrowBtn dir="next" onClick={() => scrollBy(1)} />
        </div>
      </div>

      <style>{`
        .jr-brand-track::-webkit-scrollbar { display: none; }
        .jr-brand-card {
          transition: transform .25s ease, background .25s ease, border-color .25s ease;
        }
        .jr-brand-card:hover,
        .jr-brand-card:focus-visible {
          transform: translateY(-6px);
          background: linear-gradient(200deg, #D20F32 0%, rgba(71,22,35,.6) 55%, #15181E 100%);
          border-color: rgba(210,15,50,0.65);
        }
        .jr-brand-card:focus-visible {
          outline: 2px solid #D20F32;
          outline-offset: 3px;
        }
        .jr-brand-carousel-wrap:focus-visible {
          outline: 2px solid #D20F32;
          outline-offset: 4px;
          border-radius: 12px;
        }
        @media (prefers-reduced-motion: reduce) {
          .jr-brand-card,
          .jr-brand-card:hover,
          .jr-brand-card:focus-visible { transform: none; transition: none; }
          .jr-brand-track { scroll-behavior: auto; }
        }
      `}</style>
    </section>
  );
}

function ArrowBtn({ dir, onClick }: { dir: 'prev' | 'next'; onClick: () => void }) {
  const prev = dir === 'prev';
  return (
    <button
      type="button"
      aria-label={prev ? 'Marcas anteriores' : 'Marcas siguientes'}
      onClick={onClick}
      className="absolute top-1/2 bg-jr-red border-0 text-white cursor-pointer flex items-center justify-center"
      style={{
        [prev ? 'left' : 'right']: 0,
        transform: 'translateY(-50%)',
        width: 44,
        height: 44,
        borderRadius: '50%',
        zIndex: 2,
      }}
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {prev ? <path d="M15 6l-6 6 6 6" /> : <path d="M9 6l6 6-6 6" />}
      </svg>
    </button>
  );
}
