// API de productos (lectura + CRUD de administracion).
// Lectura: usada por la landing (devuelve `Product` en espanol).
// CRUD: usada por el panel (filas crudas de Supabase).

import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { mockDelay } from './_mock/delay';
import { makeMockCollection, MOCK_KEYS } from './_mock/collection';
import {
  seedProducts,
  seedProductPhotos,
  seedBrands,
  seedCategories,
} from './_mock/seed';
import type {
  ProductRow,
  ProductPhotoRow,
  BrandRow,
  ProductCategoryRow,
  Mode,
} from '../../types/database';
import type { Product, Marca, Categoria, ProductPhoto } from '../../data/products';

// ---- Colecciones mock ---------------------------------------------------
const mockProducts   = makeMockCollection<ProductRow>(MOCK_KEYS.products,   seedProducts);
const mockPhotos     = makeMockCollection<ProductPhotoRow>(MOCK_KEYS.product_photos, seedProductPhotos);
const mockBrands     = makeMockCollection<BrandRow>(MOCK_KEYS.brands,       seedBrands);
const mockCategories = makeMockCollection<ProductCategoryRow>(MOCK_KEYS.product_categories, seedCategories);

// ---- Mapper: ProductRow (DB) -> Product (UI, espanol) -------------------
export type ProductWithRelations = {
  row: ProductRow;
  photos: ProductPhotoRow[];
  brand: BrandRow | null;
  category: ProductCategoryRow | null;
};

const CATEGORY_SLUG_TO_UI: Record<string, Categoria> = {
  bateria: 'bateria',
  hidraulico: 'hidraulico',
  bombas: 'bombas',
};

function brandToMarca(brand: BrandRow | null): Marca {
  const n = brand?.name ?? '[MARCA 5]';
  if (n === 'RAD' || n === 'TorsionX' || n === 'Milwaukee' || n === 'Gedore') return n;
  return '[MARCA 5]';
}

function toUIPhotos(photos: ProductPhotoRow[], fallback: string): ProductPhoto[] | undefined {
  if (!photos.length) return undefined;
  const sorted = [...photos].sort(
    (a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order,
  );
  const first = sorted[0];
  const mapped: ProductPhoto[] = [{ src: first.path, alt: first.alt ?? fallback }];
  for (const p of sorted.slice(1)) {
    mapped.push({ src: p.path, alt: p.alt ?? fallback });
  }
  return mapped;
}

export function toUIProduct(x: ProductWithRelations): Product {
  const { row, photos, brand, category } = x;
  const alt = `${row.name} ${row.model ?? ''}`.trim();
  return {
    id: row.slug,
    nombre: row.name,
    modelo: row.model ?? '',
    descripcion: row.short_description ?? '',
    categorias: category && CATEGORY_SLUG_TO_UI[category.slug]
      ? [CATEGORY_SLUG_TO_UI[category.slug]]
      : [],
    marca: brandToMarca(brand),
    torqueMinNm: Number(row.torque_min_nm ?? 0),
    torqueMaxNm: Number(row.torque_max_nm ?? 0),
    driveSize: row.drive_size ?? '—',
    rpm: row.rpm ?? '—',
    precision: row.precision ?? '—',
    pesoKg: Number(row.weight_kg ?? 0),
    imagen: photos.find((p) => p.is_main)?.path ?? photos[0]?.path ?? '/assets/product.png',
    disponibleArriendo: row.modes.includes('arriendo'),
    photos: toUIPhotos(photos, alt),
    longDescription: row.long_description ?? undefined,
    applications: row.applications,
    includes: row.includes,
    specs: {
      accionamiento: row.actuation ?? undefined,
      certificacionSeguridad: row.safety_cert ?? undefined,
      calibracion: row.calibration ?? undefined,
      dimensiones: row.dimensions ?? undefined,
      consumoAire: row.air_consumption ?? undefined,
    },
    datasheetUrl: row.datasheet_path ?? null,
    calibrationCertUrl: row.calibration_cert_path ?? null,
  };
}

// ---- Lectura publica ----------------------------------------------------
function assemble(
  rows: ProductRow[],
  photos: ProductPhotoRow[],
  brands: BrandRow[],
  categories: ProductCategoryRow[],
): ProductWithRelations[] {
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const catById = new Map(categories.map((c) => [c.id, c]));
  const photosByProduct = new Map<string, ProductPhotoRow[]>();
  for (const ph of photos) {
    const arr = photosByProduct.get(ph.product_id) ?? [];
    arr.push(ph);
    photosByProduct.set(ph.product_id, arr);
  }
  return rows
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((row) => ({
      row,
      photos: photosByProduct.get(row.id) ?? [],
      brand: row.brand_id ? brandById.get(row.brand_id) ?? null : null,
      category: row.category_id ? catById.get(row.category_id) ?? null : null,
    }));
}

export async function listPublished(): Promise<Product[]> {
  if (DATA_SOURCE === 'mock') {
    await mockDelay();
    const pubProducts = mockProducts.list().filter((p) => p.published);
    return assemble(pubProducts, mockPhotos.list(), mockBrands.list(), mockCategories.list())
      .map(toUIProduct);
  }
  const sb = getSupabase();
  const [products, photos, brands, categories] = await Promise.all([
    sb.from('products').select('*').eq('published', true).order('sort_order'),
    sb.from('product_photos').select('*'),
    sb.from('brands').select('*'),
    sb.from('product_categories').select('*'),
  ]);
  for (const r of [products, photos, brands, categories]) {
    if (r.error) throw new Error(r.error.message);
  }
  return assemble(
    (products.data ?? []) as ProductRow[],
    (photos.data ?? []) as ProductPhotoRow[],
    (brands.data ?? []) as BrandRow[],
    (categories.data ?? []) as ProductCategoryRow[],
  ).map(toUIProduct);
}

export async function getBySlug(slug: string): Promise<Product | null> {
  const all = await listPublished();
  return all.find((p) => p.id === slug) ?? null;
}

// ---- CRUD de administracion (mock persistente; Supabase: TODO fase 3+) --
export const adminProducts = {
  list: () => mockProducts.list(),
  getById: (id: string) => mockProducts.getById(id),
  getBySlug: (slug: string) => mockProducts.list().find((p) => p.slug === slug) ?? null,
  create: (row: Omit<ProductRow, 'id'>) => mockProducts.create(row),
  update: (id: string, patch: Partial<ProductRow>) => mockProducts.update(id, patch),
  remove: (id: string) => {
    // Cascada manual: borra sus fotos.
    for (const ph of mockPhotos.list().filter((p) => p.product_id === id)) {
      mockPhotos.remove(ph.id);
    }
    return mockProducts.remove(id);
  },
  reorder: (ids: string[]) => mockProducts.reorder(ids),
  setPublished: (id: string, published: boolean) =>
    mockProducts.setPublished(id, published),
  // Categorias y marcas para la UI del panel.
  categories: () => mockCategories.list(),
  brands: () => mockBrands.list(),
};

export const adminProductPhotos = {
  listFor: (productId: string) =>
    mockPhotos.list()
      .filter((p) => p.product_id === productId)
      .sort((a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order),
  create: (row: Omit<ProductPhotoRow, 'id'>) => mockPhotos.create(row),
  update: (id: string, patch: Partial<ProductPhotoRow>) => mockPhotos.update(id, patch),
  remove: (id: string) => mockPhotos.remove(id),
  reorder: (productId: string, orderedIds: string[]) => {
    // Reordena solo las fotos de ese producto preservando el resto.
    const rows = mockPhotos.list();
    const index = new Map(orderedIds.map((id, i) => [id, i]));
    for (const ph of rows) {
      if (ph.product_id !== productId) continue;
      const i = index.get(ph.id);
      if (i !== undefined) ph.sort_order = i * 10;
    }
    mockPhotos.replaceAll(rows);
  },
  setMain: (productId: string, photoId: string) => {
    const rows = mockPhotos.list();
    for (const ph of rows) {
      if (ph.product_id === productId) ph.is_main = ph.id === photoId;
    }
    mockPhotos.replaceAll(rows);
  },
};

// Modalidades, para los filtros/panel: evita duplicados.
export const PRODUCT_MODES: readonly Mode[] = ['venta', 'arriendo'] as const;
