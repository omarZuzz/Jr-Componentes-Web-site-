import type { Product } from '../../data/products';
import type { UnitSystem } from '../../lib/units';
import { formatTorqueRange, formatWeight } from '../../lib/units';
import { useQuote } from '../../quote/QuoteContext';
import { useProductView } from '../ProductView/ProductViewContext';

type Props = {
  product: Product;
  units: UnitSystem;
  onUnits: (u: UnitSystem) => void;
};

export default function ProductCard({ product, units, onUnits }: Props) {
  const { addItem } = useQuote();
  const { openProduct } = useProductView();
  const metric = units === 'metric';
  const range = formatTorqueRange(product.torqueMinNm, product.torqueMaxNm, units);
  const weight = formatWeight(product.pesoKg, product.precision, units);

  const openView = () => openProduct(product.id);

  return (
    <article
      className="jr-card relative w-full box-border flex flex-col gap-u-[10] min-w-0 rounded-u-[16] min-h-u-[597]"
      style={{
        backgroundImage: 'url(/assets/cardbg_dark.jpg)',
        backgroundColor: '#1a1a1a',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: 'calc(16*var(--u)) calc(24*var(--u)) calc(22*var(--u))',
      }}
    >
      <div className="flex gap-x-u-[14] items-start min-w-0">
        <h3 className="m-0 pl-u-[14] font-antonio font-bold leading-[1.25] text-white text-umin-[22/30] min-w-0 break-words" style={{ flex: '1 1 0' }}>
          {product.nombre}
          <br />
          {product.modelo}
        </h3>
        <div
          aria-hidden="true"
          className="bg-white flex-none mt-1"
          style={{ width: '2px', height: 'calc(84*var(--u))' }}
        />
        <p
          className="m-0 mt-1 font-semibold leading-[1.35] text-white text-umin-[11/14] min-w-0 break-words"
          style={{ flex: '1 1 0' }}
        >
          {product.descripcion}
        </p>
      </div>

      <button
        type="button"
        onClick={openView}
        aria-label={`Ver ficha rápida de ${product.nombre} ${product.modelo}`}
        className="self-center bg-transparent border-0 p-0"
        style={{ cursor: 'zoom-in', marginTop: 'calc(-24*var(--u))' }}
      >
        <img
          src={product.imagen}
          alt={`${product.nombre} ${product.modelo}`}
          loading="lazy"
          width={274}
          height={279}
          className="object-cover block w-u-[274] h-u-[279] pointer-events-none"
        />
      </button>

      <div
        className="jr-card-toggle self-center flex items-center gap-1 bg-jr-bg rounded-2xl p-[3px]"
        style={{
          marginTop: 'calc(-26*var(--u))',
          marginLeft: 'calc(70*var(--u))',
        }}
      >
        <button
          type="button"
          aria-pressed={metric}
          onClick={() => onUnits('metric')}
          className={`text-white border-0 rounded-xl px-u-[14] min-h-8 font-inter font-bold cursor-pointer text-umin-[13/18] ${
            metric ? 'bg-jr-red' : 'bg-transparent'
          }`}
        >
          Nm / KG
        </button>
        <svg
          aria-hidden="true"
          width="22"
          height="12"
          viewBox="0 0 22 12"
          fill="none"
          stroke="#9a9898"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M1 4h19l-4-3M21 8H2l4 3" />
        </svg>
        <button
          type="button"
          aria-pressed={!metric}
          onClick={() => onUnits('imperial')}
          className={`text-white border-0 rounded-xl px-u-[14] min-h-8 font-inter font-bold cursor-pointer text-umin-[13/18] ${
            !metric ? 'bg-jr-red' : 'bg-transparent'
          }`}
        >
          ft - lb
        </button>
      </div>

      <dl
        className="m-0 bg-jr-bg rounded-u-[16] p-u-[16] grid gap-y-u-[10] gap-x-u-[16]"
        style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
      >
        <SpecCell label="RANGO DE TORQUE" value={range} />
        <SpecCell label="DRIVE SIZE" value={product.driveSize} />
        <SpecCell label="VELOCIDAD / RÉGIMEN" value={product.rpm} />
        <SpecCell label="PRECISIÓN / PESO" value={weight} />
      </dl>

      <div
        className="grid gap-u-[12] mt-auto"
        style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
      >
        <button
          type="button"
          onClick={openView}
          className="flex items-center justify-center bg-jr-bg text-white font-antonio font-bold tracking-[0.02em] rounded-u-[12] text-center border-0 cursor-pointer text-umin-[15/22] min-h-umin-[44/56]"
        >
          VER FICHA RÁPIDA
        </button>
        <button
          type="button"
          onClick={() => addItem(product.id)}
          aria-label={`Cotizar ${product.nombre} ${product.modelo}`}
          className="jr-card-cta border-0 text-white font-antonio font-bold tracking-[0.02em] rounded-u-[12] cursor-pointer text-umin-[15/22] min-h-umin-[44/56]"
        >
          + COTIZAR EQUIPO
        </button>
      </div>
    </article>
  );
}

function SpecCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="font-semibold text-jr-tag2 text-umin-[11/15]">{label}</dt>
      <dd className="m-0 font-bold text-umin-[12/16]">{value}</dd>
    </div>
  );
}
