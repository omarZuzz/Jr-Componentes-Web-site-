import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Marca, Product, ProductGroup, ProductMode, Technology } from '../../data/products';
import { useProducts } from '../../lib/hooks/useLandingData';

export type Need = 'todos' | ProductGroup;
export type Tech = 'todas' | Technology;
export type MarcaFilter = 'todas' | Marca;

export const TORQUE_MAX = 44000;
export const TORQUE_STEP = 500;
export const DEFAULT_MIN_TORQUE = 8500;

export type CatalogCtx = {
  mode: ProductMode;
  products: Product[];           // publicados en este mode (sin filtros)
  filtered: Product[];           // tras aplicar filtros
  needsCount: Record<Need, number>;
  need: Need;      setNeed: (v: Need) => void;
  tech: Tech;      setTech: (v: Tech) => void;
  marca: MarcaFilter; setMarca: (v: MarcaFilter) => void;
  torqueMin: number; setTorqueMin: (v: number) => void;
  resetFilters: () => void;
};

const Ctx = createContext<CatalogCtx | null>(null);

export function CatalogProvider({ mode, children }: { mode: ProductMode; children: ReactNode }) {
  const { data: all = [] } = useProducts();

  const products = useMemo(
    () => all.filter((p) => p.modes?.includes(mode)),
    [all, mode],
  );

  const [need, setNeed] = useState<Need>('todos');
  const [tech, setTech] = useState<Tech>('todas');
  const [marca, setMarca] = useState<MarcaFilter>('todas');
  const [torqueMin, setTorqueMin] = useState<number>(DEFAULT_MIN_TORQUE);

  const needsCount = useMemo(() => {
    const base: Record<Need, number> = { todos: 0, torque: 0, levante: 0 };
    for (const p of products) {
      base.todos++;
      if (p.group) base[p.group]++;
    }
    return base;
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (need !== 'todos' && p.group !== need) return false;
      if (tech !== 'todas' && p.technology !== tech) return false;
      if (marca !== 'todas' && p.marca !== marca) return false;
      // El slider de torque solo filtra equipos con torque; los cilindros u
      // otros sin torque no se excluyen por ese filtro.
      if (torqueMin > 0 && p.hasTorqueUnits) {
        if (p.torqueMaxNm < torqueMin) return false;
      }
      return true;
    });
  }, [products, need, tech, marca, torqueMin]);

  const resetFilters = () => {
    setNeed('todos');
    setTech('todas');
    setMarca('todas');
    setTorqueMin(0);
  };

  const value: CatalogCtx = {
    mode, products, filtered, needsCount,
    need, setNeed, tech, setTech, marca, setMarca, torqueMin, setTorqueMin,
    resetFilters,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalog(): CatalogCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCatalog fuera de <CatalogProvider>');
  return ctx;
}
