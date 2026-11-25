import { useCallback, useMemo, useState } from 'react';
import type { Marca, Product } from '../data/products';
import type { UnitSystem } from '../lib/units';
import { useUnits } from '../units/UnitsContext';

export type Need = 'todos' | 'arriendo' | 'bateria' | 'hidraulico' | 'bombas';

// `units` ya no vive en el filtro: es global vía UnitsContext para que la
// tarjeta, el ProductView y el cotizador compartan el sistema elegido.
export type FiltersState = {
  need: Need;
  units: UnitSystem;
  torqueNm: number;
  marca: 'todas' | Marca;
};

export const INITIAL_FILTERS: Omit<FiltersState, 'units'> = {
  need: 'todos',
  torqueNm: 0,
  marca: 'todas',
};

function matchesNeed(p: Product, need: Need): boolean {
  switch (need) {
    case 'todos':
      return true;
    case 'arriendo':
      return p.disponibleArriendo;
    case 'bateria':
    case 'hidraulico':
    case 'bombas':
      return p.categorias.includes(need);
  }
}

function matchesTorque(p: Product, torqueNm: number): boolean {
  if (torqueNm === 0) return true;
  // Oculta accesorios sin torque y herramientas que no cubren el requerido.
  if (p.torqueMaxNm === 0) return false;
  return p.torqueMaxNm >= torqueNm;
}

function matchesMarca(p: Product, marca: FiltersState['marca']): boolean {
  return marca === 'todas' || p.marca === marca;
}

export function useEquipmentFilters(products: Product[]) {
  const [state, setState] = useState(INITIAL_FILTERS);
  const { units, setUnits } = useUnits();

  const setNeed = useCallback(
    (need: Need) => setState((s) => ({ ...s, need })),
    [],
  );
  const setTorque = useCallback(
    (torqueNm: number) => setState((s) => ({ ...s, torqueNm })),
    [],
  );
  const setMarca = useCallback(
    (marca: FiltersState['marca']) => setState((s) => ({ ...s, marca })),
    [],
  );
  const reset = useCallback(() => setState(INITIAL_FILTERS), []);

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          matchesNeed(p, state.need) &&
          matchesTorque(p, state.torqueNm) &&
          matchesMarca(p, state.marca),
      ),
    [products, state.need, state.torqueNm, state.marca],
  );

  const filters: FiltersState = { ...state, units };

  return {
    filters,
    setNeed,
    setUnits,
    setTorque,
    setMarca,
    reset,
    all: products,
    filtered,
  };
}
