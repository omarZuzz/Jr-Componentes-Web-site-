import { MARCAS, type Marca } from '../../data/products';
import { fmtInt, nmToFtLb } from '../../lib/units';
import { useUnits } from '../../units/UnitsContext';
import {
  TORQUE_MAX,
  TORQUE_STEP,
  useCatalog,
  type Tech,
} from './CatalogContext';

const TECHS: { id: Tech; label: string }[] = [
  { id: 'todas', label: 'Todas las tecnologías' },
  { id: 'bateria', label: 'Batería (B-RAD)' },
  { id: 'neumatico', label: 'Neumáticos' },
  { id: 'electrico', label: 'Eléctricos (E-RAD)' },
  { id: 'hidraulico', label: 'Hidráulicos (TorsionX / MXTA)' },
  { id: 'cilindro', label: 'Cilindros y gatas hidráulicas' },
];

// Panel de filtros compartido entre /arriendo y /compra. Lee / escribe el
// estado en CatalogContext; la marca se sincroniza con el BrandCarousel.
export default function CatalogFilters({
  marcaId = 'catalog-marca',
  torqueId = 'catalog-torque',
}: {
  marcaId?: string;
  torqueId?: string;
}) {
  const { needsCount, need, setNeed, tech, setTech, marca, setMarca, torqueMin, setTorqueMin } =
    useCatalog();
  const { units, setUnits } = useUnits();
  const metric = units === 'metric';
  const torqueLabel = metric
    ? `≥ ${fmtInt(torqueMin)} Nm`
    : `≥ ${fmtInt(nmToFtLb(torqueMin))} ft-lb`;

  return (
    <div
      className="rounded-u-[16] border-u-[4] flex flex-col"
      style={{
        background: '#353434',
        borderColor: '#D20F32',
        padding: 'calc(20 * var(--u)) calc(30 * var(--u)) calc(24 * var(--u))',
        gap: 'calc(22 * var(--u))',
        boxShadow: '0 0 10px rgba(210,15,50,0.8)',
      }}
    >
      {/* Fila 1: necesidad + unidades */}
      <div className="flex flex-wrap justify-between gap-y-5 gap-x-umin-[20/48]">
        <div className="flex flex-col gap-u-[14] flex-[1_1_520px] min-w-0">
          <div className="text-umin-[14/22] font-bold tracking-[0.02em] text-jr-tag1">
            FILTRAR POR NECESIDAD:
          </div>
          <div role="group" aria-label="Filtrar por necesidad" className="flex flex-wrap gap-2">
            <NeedChip label={`Todos (${needsCount.todos})`} on={need === 'todos'} onClick={() => setNeed('todos')} />
            <NeedChip label="Torque controlado" on={need === 'torque'} onClick={() => setNeed('torque')} />
            <NeedChip label="Levante hidráulico" on={need === 'levante'} onClick={() => setNeed('levante')} />
          </div>
        </div>
        <div className="flex flex-col gap-u-[14] flex-[0_1_380px] min-w-0">
          <div className="text-umin-[14/22] font-bold tracking-[0.02em] text-jr-tag1">
            SISTEMA DE UNIDADES:
          </div>
          <div role="group" aria-label="Sistema de unidades" className="flex flex-wrap gap-2">
            <NeedChip label="Métrico (Nm / kg)" on={metric} onClick={() => setUnits('metric')} />
            <NeedChip label="Imperial (ft-lb / lbs)" on={!metric} onClick={() => setUnits('imperial')} />
          </div>
        </div>
      </div>

      <div className="h-px" style={{ background: '#5B5B5B' }} />

      {/* Fila 2: tecnologia */}
      <div role="group" aria-label="Filtrar por tecnología" className="flex flex-wrap gap-2">
        {TECHS.map((t) => {
          const on = tech === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onClick={() => setTech(t.id)}
              className="font-inter font-light text-white cursor-pointer text-umin-[12/16] min-h-umin-[32/40] px-u-[16]"
              style={{
                borderRadius: 999,
                background: on ? 'rgba(210,15,50,0.3)' : '#6E6D6D',
                border: `1px solid ${on ? '#D20F32' : '#C1BEBE'}`,
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="h-px" style={{ background: '#5B5B5B' }} />

      {/* Fila 3: marca + slider */}
      <div className="flex flex-wrap justify-between gap-y-5 gap-x-umin-[20/48]">
        <div className="flex flex-col gap-u-[12] flex-[1_1_320px] min-w-0">
          <label htmlFor={marcaId} className="text-umin-[14/22] font-bold tracking-[0.02em] text-jr-tag1">
            FILTRAR POR MARCA OFICIAL:
          </label>
          <select
            id={marcaId}
            value={marca}
            onChange={(e) => setMarca(e.target.value as 'todas' | Marca)}
            className="bg-jr-bg text-white border border-jr-border rounded w-full px-u-[14] font-inter font-bold text-umin-[13/18] min-h-umin-[40/42]"
          >
            <option value="todas">Todas las marcas representadas ({MARCAS.length})</option>
            {MARCAS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-u-[12] flex-[1_1_520px] min-w-0">
          <label htmlFor={torqueId} className="text-umin-[14/22] font-bold tracking-[0.02em] text-jr-tag1">
            TORQUE MÍNIMO REQUERIDO:
          </label>
          <div className="flex flex-wrap items-baseline gap-y-1 gap-x-umin-[4/32]">
            <span className="text-umin-[14/20] font-bold text-jr-redText">{torqueLabel}</span>
            <button
              type="button"
              onClick={() => setTorqueMin(0)}
              className="bg-transparent border-0 text-jr-white font-inter font-light underline cursor-pointer py-2 text-umin-[13/18]"
            >
              Restablecer
            </button>
          </div>
          <input
            id={torqueId}
            className="jr-range w-full h-6 m-0 min-w-0"
            type="range"
            min={0}
            max={TORQUE_MAX}
            step={TORQUE_STEP}
            value={torqueMin}
            onChange={(e) => setTorqueMin(Number(e.target.value))}
          />
          <div aria-hidden="true" className="flex justify-between gap-2 text-umin-[11/14] font-semibold text-jr-tag1">
            <span>0</span>
            <span className="max-[760px]:hidden">10.000</span>
            <span className="max-[760px]:hidden">22.000</span>
            <span className="max-[760px]:hidden">33.000</span>
            <span>44.000 Nm</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function NeedChip({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`text-white border-0 cursor-pointer font-inter font-bold rounded-u-[6] px-u-[12] text-umin-[13/18] min-h-umin-[36/42] ${
        on ? 'bg-jr-red' : 'bg-jr-bg'
      }`}
    >
      {label}
    </button>
  );
}
