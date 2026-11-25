import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { UnitSystem } from '../lib/units';

type Ctx = {
  units: UnitSystem;
  setUnits: (u: UnitSystem) => void;
};

const UnitsCtx = createContext<Ctx | null>(null);

export function UnitsProvider({ children }: { children: ReactNode }) {
  const [units, setUnitsState] = useState<UnitSystem>('metric');
  const setUnits = useCallback((u: UnitSystem) => setUnitsState(u), []);
  const value = useMemo<Ctx>(() => ({ units, setUnits }), [units, setUnits]);
  return <UnitsCtx.Provider value={value}>{children}</UnitsCtx.Provider>;
}

export function useUnits() {
  const ctx = useContext(UnitsCtx);
  if (!ctx) throw new Error('useUnits debe usarse dentro de <UnitsProvider>.');
  return ctx;
}
