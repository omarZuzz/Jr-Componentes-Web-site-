export type CaseCategory = 'todos' | 'mineria' | 'ingenieria' | 'energia';

export type CaseChip = {
  id: CaseCategory;
  label: string;
  count: number;
};

export const CASE_CHIPS: CaseChip[] = [
  { id: 'todos',      label: 'Todos',                       count: 27 },
  { id: 'mineria',    label: 'Minería y OEM',               count: 9 },
  { id: 'ingenieria', label: 'Ingeniería y montaje',        count: 11 },
  { id: 'energia',    label: 'Energía naval y transporte',  count: 7 },
];

export type ClientCase = {
  name: string;
  sector: string;
  category: Exclude<CaseCategory, 'todos'>;
};

// TODO: completar los 27 casos con su categoría definitiva.
export const CLIENTS: ClientCase[] = [
  { name: 'FINNING',       sector: 'OEM & Minería',          category: 'mineria' },
  { name: 'KOMATSU',       sector: 'OEM & Minería',          category: 'mineria' },
  { name: 'VULCO (WEIR)',  sector: 'Procesamiento Mineral',  category: 'mineria' },
  { name: 'BAILAC',        sector: 'Servicios Mineros',      category: 'mineria' },
  { name: 'OTRACO',        sector: 'Gestión Neumáticos CAEX',category: 'mineria' },
  { name: 'ICV',           sector: 'Minería y Mov. Tierra',  category: 'mineria' },
  { name: 'MINE PARTNER',  sector: 'Soporte Minero',         category: 'mineria' },
];
