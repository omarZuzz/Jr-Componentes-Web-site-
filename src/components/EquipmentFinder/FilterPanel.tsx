import { MARCAS } from '../../data/products';
import type { FiltersState, Need } from '../../hooks/useEquipmentFilters';
import { fmtInt, nmToFtLb } from '../../lib/units';

type Props = {
  filters: FiltersState;
  totalCount: number;
  filteredCount: number;
  needsCount: Record<Need, number>;
  onNeed: (n: Need) => void;
  onUnits: (u: FiltersState['units']) => void;
  onTorque: (t: number) => void;
  onMarca: (m: FiltersState['marca']) => void;
  onReset: () => void;
};

const NEEDS: { id: Need; label: (c: number) => string }[] = [
  { id: 'todos', label: (c) => `Todos (${c})` },
  { id: 'arriendo', label: () => 'Disponible para Arriendo' },
  { id: 'bateria', label: () => 'Torque a Batería' },
  { id: 'hidraulico', label: () => 'Torque hidráulico' },
  { id: 'bombas', label: () => 'Bombas y accesorios' },
];

export default function FilterPanel({
  filters,
  totalCount,
  filteredCount,
  needsCount,
  onNeed,
  onUnits,
  onTorque,
  onMarca,
  onReset,
}: Props) {
  const metric = filters.units === 'metric';
  const t = filters.torqueNm;
  const torqueLabel =
    t === 0
      ? metric
        ? 'Cubre hasta 15.000 Nm (todos los rangos)'
        : `Cubre hasta ${fmtInt(nmToFtLb(15000))} ft-lb (todos los rangos)`
      : metric
        ? `Desde ${fmtInt(t)} Nm`
        : `Desde ${fmtInt(nmToFtLb(t))} ft-lb`;

  return (
    <div
      className="bg-jr-panel border-[#D20F32] rounded-u-[16] border-u-[4] flex flex-col gap-u-[22]"
      style={{ padding: 'calc(20*var(--u)) calc(30*var(--u)) calc(24*var(--u))' }}
    >
      {/* Fila 1: necesidad + unidades */}
      <div className="flex flex-wrap justify-between gap-y-5 gap-x-umin-[20/48]">
        <div className="flex flex-col gap-u-[14] flex-[1_1_520px] min-w-0">
          <div className="text-umin-[14/22] font-bold tracking-[0.02em] text-jr-tag1">
            FILTRAR POR NECESIDAD:
          </div>
          <div role="group" aria-label="Filtrar por necesidad" className="flex flex-wrap gap-2">
            {NEEDS.map((n) => {
              const on = filters.need === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onNeed(n.id)}
                  className={`text-white border-0 cursor-pointer font-inter font-bold rounded-u-[6] px-u-[12] text-umin-[13/18] min-h-umin-[36/42] ${
                    on ? 'bg-jr-red' : 'bg-jr-bg'
                  }`}
                >
                  {n.id === 'todos' ? n.label(totalCount) : n.label(needsCount[n.id])}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-u-[14] flex-[0_1_380px] min-w-0">
          <div className="text-umin-[14/22] font-bold tracking-[0.02em] text-jr-tag1">
            SISTEMA DE UNIDADES:
          </div>
          <div role="group" aria-label="Sistema de unidades" className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={metric}
              onClick={() => onUnits('metric')}
              className={`text-white border-0 cursor-pointer font-inter font-bold rounded-u-[6] px-u-[12] text-umin-[13/18] min-h-umin-[36/42] ${
                metric ? 'bg-jr-red' : 'bg-jr-bg'
              }`}
            >
              Métrico (Nm / kg)
            </button>
            <button
              type="button"
              aria-pressed={!metric}
              onClick={() => onUnits('imperial')}
              className={`text-white border-0 cursor-pointer font-inter font-bold rounded-u-[6] px-u-[12] text-umin-[13/18] min-h-umin-[36/42] ${
                !metric ? 'bg-jr-red' : 'bg-jr-bg'
              }`}
            >
              Imperial (ft-lb / lbs)
            </button>
          </div>
        </div>
      </div>

      <div className="h-px bg-jr-border" />

      {/* Fila 2: torque + marca */}
      <div className="flex flex-wrap justify-between gap-y-5 gap-x-umin-[20/48]">
        <div className="flex flex-col gap-u-[12] flex-[1_1_520px] min-w-0">
          <label
            htmlFor="torque"
            className="text-umin-[14/22] font-bold tracking-[0.02em] text-jr-tag1"
          >
            SELECTOR DE RANGO DE TORQUE REQUERIDO:
          </label>
          <div className="flex flex-wrap items-baseline gap-y-1 gap-x-umin-[4/32]">
            <span className="text-umin-[14/20] font-bold text-jr-redText">{torqueLabel}</span>
            <button
              type="button"
              onClick={onReset}
              className="bg-transparent border-0 text-jr-white font-inter font-light underline cursor-pointer py-2 text-umin-[13/18]"
            >
              Restablecer filtros
            </button>
          </div>
          <input
            id="torque"
            className="jr-range w-full h-6 m-0 min-w-0 max-w-u-[780]"
            type="range"
            min={0}
            max={15000}
            step={500}
            value={t}
            onChange={(e) => onTorque(Number(e.target.value))}
          />
          <div
            aria-hidden="true"
            className="flex justify-between gap-2 max-w-u-[780] text-umin-[11/14] font-semibold text-jr-tag1"
          >
            <span>Mostrar todos (0 Nm)</span>
            <span className="max-[760px]:hidden">1.500</span>
            <span className="max-[760px]:hidden">3.500</span>
            <span>7.500</span>
            <span className="max-[760px]:hidden">11.000</span>
            <span>15.000 Nm</span>
          </div>
        </div>

        <div className="flex flex-col gap-u-[12] flex-[0_1_520px] min-w-0">
          <label
            htmlFor="marca"
            className="text-umin-[14/22] font-bold tracking-[0.02em] text-jr-tag1"
          >
            FILTRAR POR MARCA OFICIAL:
          </label>
          <select
            id="marca"
            value={filters.marca}
            onChange={(e) => onMarca(e.target.value as FiltersState['marca'])}
            className="bg-jr-bg text-white border border-jr-border rounded w-full px-u-[14] font-inter font-bold text-umin-[13/18] min-h-umin-[40/42]"
          >
            <option value="todas">Todas las marcas representadas ({MARCAS.length})</option>
            {MARCAS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <div className="text-umin-[12/14] font-bold text-jr-yellow">
            Mostrando {filteredCount} de {totalCount} equipos disponibles en Chile
          </div>
        </div>
      </div>
    </div>
  );
}
