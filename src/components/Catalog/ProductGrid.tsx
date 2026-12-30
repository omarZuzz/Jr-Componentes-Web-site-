import { useUnits } from '../../units/UnitsContext';
import ProductCard from '../EquipmentFinder/ProductCard';
import { useCatalog } from './CatalogContext';

// Grilla de resultados + boton "VER MAS +". Reutiliza ProductCard de inicio.
// Vacio -> estado vacio con "Restablecer filtros".
export default function ProductGrid() {
  const { filtered, resetFilters } = useCatalog();
  const { units, setUnits } = useUnits();

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center gap-u-[16] py-u-[48] text-center">
        <p className="m-0 font-antonio font-bold text-white text-umin-[22/36]">
          Ningún equipo coincide con tus filtros.
        </p>
        <p className="m-0 text-jr-tag1 text-umin-[14/18]">
          Prueba bajando el mínimo de torque o ampliando la tecnología.
        </p>
        <button
          type="button"
          onClick={resetFilters}
          className="bg-jr-red text-white font-antonio font-bold border-0 cursor-pointer rounded-u-[12] text-umin-[16/22] min-h-umin-[44/56] px-u-[24]"
        >
          Restablecer filtros
        </button>
      </div>
    );
  }

  return (
    <>
      <div
        className="grid justify-center gap-u-[32] pt-2"
        style={{
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 320px), calc(458 * var(--u))))',
        }}
      >
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} units={units} onUnits={setUnits} />
        ))}
      </div>
      <div className="flex justify-center">
        <button
          type="button"
          className="flex items-center justify-center gap-3.5 box-border bg-jr-red text-white font-antonio font-bold tracking-[0.03em] border-0 cursor-pointer rounded-u-[12] text-umin-[20/31] h-umin-[48/72]"
          style={{
            width: 'min(100%, calc(349 * var(--u)))',
            minWidth: 'min(100%, 220px)',
          }}
        >
          VER MÁS{' '}
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F5F5F5" strokeWidth="3" strokeLinecap="round">
            <path d="M12 3v18M3 12h18" />
          </svg>
        </button>
      </div>
    </>
  );
}
