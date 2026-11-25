// Factores exactos pedidos: 1 Nm = 0,7376 ft-lb · 1 kg = 2,2046 lb.
export const NM_TO_FTLB = 0.7376;
export const KG_TO_LB = 2.2046;

const esCL = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });
const esCL1 = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 1 });

export const fmtInt = (v: number) => esCL.format(Math.round(v));
export const fmt1 = (v: number) => esCL1.format(v);

export function nmToFtLb(nm: number) {
  return nm * NM_TO_FTLB;
}
export function kgToLb(kg: number) {
  return kg * KG_TO_LB;
}

export type UnitSystem = 'metric' | 'imperial';

export function formatTorqueRange(
  minNm: number,
  maxNm: number,
  units: UnitSystem,
) {
  if (minNm === 0 && maxNm === 0) return '—';
  if (units === 'metric') return `${fmtInt(minNm)} – ${fmtInt(maxNm)} Nm`;
  return `${fmtInt(nmToFtLb(minNm))} – ${fmtInt(nmToFtLb(maxNm))} ft-lb`;
}

export function formatWeight(
  pesoKg: number,
  precision: string,
  units: UnitSystem,
) {
  if (units === 'metric') return `${precision} • ${fmt1(pesoKg)} kg`;
  return `${precision} • ${fmt1(kgToLb(pesoKg))} lb`;
}
