import { useMemo, useState } from 'react';
import { useEquipmentFilters, type Need } from '../../hooks/useEquipmentFilters';
import { useProducts } from '../../lib/hooks/useLandingData';
import FilterPanel from './FilterPanel';
import ProductCard from './ProductCard';

const VISIBLE_DEFAULT = 3;

export default function EquipmentFinder() {
  const { data: products = [], isLoading, isError, refetch } = useProducts();
  const {
    filters,
    filtered,
    setNeed,
    setUnits,
    setTorque,
    setMarca,
    reset,
  } = useEquipmentFilters(products);

  const [expanded, setExpanded] = useState(false);

  const needsCount = useMemo(() => {
    const base = { todos: 0, arriendo: 0, bateria: 0, hidraulico: 0, bombas: 0 } as Record<
      Need,
      number
    >;
    for (const p of products) {
      base.todos++;
      if (p.disponibleArriendo) base.arriendo++;
      for (const c of p.categorias) base[c]++;
    }
    return base;
  }, [products]);

  const shown = expanded ? filtered : filtered.slice(0, VISIBLE_DEFAULT);
  const hasMore = filtered.length > VISIBLE_DEFAULT;
  const empty = filtered.length === 0;

  return (
    <section
      aria-labelledby="finder-title"
      className="bg-jr-bg px-4 py-u-[40]"
      style={{ paddingBottom: 'calc(72*var(--u))' }}
    >
      <div className="mx-auto max-w-container flex flex-col gap-u-[36]">
        <div className="flex flex-col items-center gap-u-[12] text-center">
          <h2
            id="finder-title"
            className="m-0 font-antonio font-bold leading-[1.1] text-white text-umin-[34/70]"
          >
            ENCUENTRA EL EQUIPO EXACTO.
          </h2>
          <p className="m-0 leading-[1.5] text-white text-umin-[15/20]">
            Filtra por tecnología y capacidad. Cada equipo se entrega probado y con respaldo técnico.
          </p>
        </div>

        <FilterPanel
          filters={filters}
          totalCount={products.length}
          filteredCount={filtered.length}
          needsCount={needsCount}
          onNeed={setNeed}
          onUnits={setUnits}
          onTorque={setTorque}
          onMarca={setMarca}
          onReset={reset}
        />

        {isLoading ? (
          <div
            aria-busy="true"
            aria-label="Cargando catálogo"
            className="grid justify-center gap-u-[32] pt-2"
            style={{
              gridTemplateColumns:
                'repeat(auto-fit, minmax(min(100%, 320px), calc(458 * var(--u))))',
            }}
          >
            {Array.from({ length: VISIBLE_DEFAULT }).map((_, i) => (
              <div
                key={i}
                aria-hidden="true"
                className="rounded-u-[16] animate-pulse"
                style={{
                  background: '#2A2A2A',
                  width: 'calc(458 * var(--u))',
                  maxWidth: '100%',
                  aspectRatio: '458 / 540',
                }}
              />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-u-[16] py-u-[48] text-center">
            <p className="m-0 font-antonio font-bold text-white text-umin-[22/36]">
              No pudimos cargar el catálogo.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="bg-jr-red text-white border-0 rounded-u-[12] cursor-pointer font-antonio font-bold tracking-[0.03em] px-u-[28] min-h-umin-[44/56] text-umin-[16/22]"
            >
              Reintentar
            </button>
          </div>
        ) : empty ? (
          <div className="flex flex-col items-center gap-u-[16] py-u-[48] text-center">
            <p className="m-0 font-antonio font-bold text-white text-umin-[22/36]">
              Ningún equipo coincide con tus filtros.
            </p>
            <p className="m-0 text-jr-tag1 text-umin-[14/18]">
              Prueba ampliando el rango de torque o cambia de necesidad.
            </p>
            <button
              type="button"
              onClick={reset}
              className="bg-jr-red text-white border-0 rounded-u-[12] cursor-pointer font-antonio font-bold tracking-[0.03em] px-u-[28] min-h-umin-[44/56] text-umin-[16/22]"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <>
            <div
              className="grid justify-center gap-u-[32] pt-2"
              style={{
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(min(100%, 320px), calc(458 * var(--u))))',
              }}
            >
              {shown.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  units={filters.units}
                  onUnits={setUnits}
                />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  aria-expanded={expanded}
                  className="flex items-center justify-center gap-3.5 box-border bg-jr-red text-white font-antonio font-bold tracking-[0.03em] border-0 cursor-pointer rounded-u-[12] text-umin-[20/31] h-umin-[48/72]"
                  style={{
                    width: 'min(100%, calc(349 * var(--u)))',
                    minWidth: 'min(100%, 220px)',
                  }}
                >
                  {expanded ? 'VER MENOS' : 'VER MÁS'}{' '}
                  <svg
                    aria-hidden="true"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#F5F5F5"
                    strokeWidth="3"
                    strokeLinecap="round"
                  >
                    {expanded ? <path d="M3 12h18" /> : <path d="M12 3v18M3 12h18" />}
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
