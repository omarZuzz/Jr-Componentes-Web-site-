// API de productos (lectura + CRUD de administracion).
// Lectura: usada por la landing (devuelve `Product` en espanol).
// CRUD: usada por el panel. Todas las operaciones admin son async: en modo
// mock usan la coleccion de localStorage; en modo supabase hablan con la BD.

import { DATA_SOURCE } from '../dataSource';
import { getSupabase } from '../supabase';
import { http, httpData } from '../http';
import { restCrud } from './_rest/crud';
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
import type {
  Product,
  Marca,
  Categoria,
  ProductPhoto,
  Technology,
  ProductGroup,
  ProductMode,
  KeySpec,
  ProductChip,
} from '../../data/products';
import { storageUrl } from '../storage';

// ---- Colecciones mock ---------------------------------------------------
const mockProducts   = makeMockCollection<ProductRow>(MOCK_KEYS.products,   seedProducts);
const mockPhotos     = makeMockCollection<ProductPhotoRow>(MOCK_KEYS.product_photos, seedProductPhotos);
const mockBrands     = makeMockCollection<BrandRow>(MOCK_KEYS.brands,       seedBrands);

// REST adapters
const restProducts = restCrud<ProductRow>('products', 'products');
const restBrands = restCrud<BrandRow>('brands', 'brands');
const restCategories = restCrud<ProductCategoryRow>('categories', 'categories');

// Shape que devuelve GET /api/products del backend (con relaciones eager-load).
type RestProductItem = ProductRow & {
  photos?: ProductPhotoRow[];
  brand?: BrandRow | null;
  category?: ProductCategoryRow | null;
};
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
  const raw = brand?.name ?? '';
  const n = raw.trim();
  const lower = n.toLowerCase();
  if (lower === 'rad') return 'RAD';
  if (lower === 'torsionx') return 'TorsionX';
  if (lower === 'milwaukee') return 'Milwaukee';
  if (lower === 'gedore') return 'Gedore';
  if (lower === 'durapac') return 'Durapac';
  return '[MARCA 6]';
}

function toUIPhotos(photos: ProductPhotoRow[], fallback: string): ProductPhoto[] | undefined {
  if (!photos.length) return undefined;
  const sorted = [...photos].sort(
    (a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order,
  );
  const first = sorted[0];
  const mapped: ProductPhoto[] = [{ src: storageUrl(first.path), alt: first.alt ?? fallback }];
  for (const p of sorted.slice(1)) {
    mapped.push({ src: storageUrl(p.path), alt: p.alt ?? fallback });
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
    imagen: storageUrl(photos.find((p) => p.is_main)?.path ?? photos[0]?.path) || '/assets/product.png',
    disponibleArriendo: row.modes.includes('arriendo'),
    technology: (row.technology ?? 'bateria') as Technology,
    group: (row.product_group ?? 'torque') as ProductGroup,
    capacityTons: row.capacity_tons,
    hasTorqueUnits: row.has_torque_units,
    modes: row.modes as ProductMode[],
    keySpecs: (row.key_specs ?? []) as KeySpec[],
    chips: (row.chips ?? []) as ProductChip[],
    featuredBanner: row.featured_banner,
    bannerCopy: row.banner_copy ?? null,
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
    datasheetUrl: row.datasheet_path ? storageUrl(row.datasheet_path) : null,
    calibrationCertUrl: row.calibration_cert_path ? storageUrl(row.calibration_cert_path) : null,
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
  if (DATA_SOURCE === 'rest') {
    const items = await httpData<RestProductItem[]>('/api/products');
    return items
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((row) => toUIProduct({
        row,
        photos: row.photos ?? [],
        brand: row.brand ?? null,
        category: row.category ?? null,
      }));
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

// Resuelve slugs de producto a sus UUIDs reales. En mock consulta la coleccion
// local; en supabase hace un unico select por lote. Devuelve un Map slug->id;
// los slugs no encontrados quedan ausentes del mapa.
export async function resolveProductIdsBySlug(
  slugs: readonly string[],
): Promise<Map<string, string>> {
  const unique = Array.from(new Set(slugs.filter(Boolean)));
  const out = new Map<string, string>();
  if (unique.length === 0) return out;
  if (DATA_SOURCE === 'mock') {
    const rows = mockProducts.list();
    for (const slug of unique) {
      const row = rows.find((r) => r.slug === slug);
      if (row) out.set(slug, row.id);
    }
    return out;
  }
  if (DATA_SOURCE === 'rest') {
    const rows = await restProducts.listAll();
    const bySlug = new Map(rows.map((r) => [r.slug, r.id]));
    for (const slug of unique) {
      const id = bySlug.get(slug);
      if (id) out.set(slug, id);
    }
    return out;
  }
  const sb = getSupabase();
  const { data, error } = await sb
    .from('products')
    .select('id,slug')
    .in('slug', unique);
  if (error) throw new Error(error.message);
  for (const r of (data ?? []) as Pick<ProductRow, 'id' | 'slug'>[]) {
    out.set(r.slug, r.id);
  }
  return out;
}

// ---- CRUD de administracion --------------------------------------------
// Todas las operaciones son async. En mock operan contra localStorage; en
// supabase hablan con la BD. Las RLS/grants ya autorizan a staff/admin.

export const adminProducts = {
  list: async (): Promise<ProductRow[]> => {
    if (DATA_SOURCE === 'mock') return mockProducts.list();
    if (DATA_SOURCE === 'rest') return restProducts.listAll();
    const sb = getSupabase();
    const { data, error } = await sb.from('products').select('*').order('sort_order');
    if (error) throw new Error(error.message);
    return (data ?? []) as ProductRow[];
  },

  getById: async (id: string): Promise<ProductRow | null> => {
    if (DATA_SOURCE === 'mock') return mockProducts.getById(id) ?? null;
    if (DATA_SOURCE === 'rest') { try { return await restProducts.getById(id); } catch { return null; } }
    const sb = getSupabase();
    const { data, error } = await sb.from('products').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as ProductRow | null) ?? null;
  },

  create: async (row: Omit<ProductRow, 'id'>): Promise<ProductRow> => {
    if (DATA_SOURCE === 'mock') return mockProducts.create(row);
    if (DATA_SOURCE === 'rest') return restProducts.create(row as Partial<ProductRow>);
    const sb = getSupabase();
    const { data, error } = await sb.from('products').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return data as ProductRow;
  },

  update: async (id: string, patch: Partial<ProductRow>): Promise<ProductRow | null> => {
    if (DATA_SOURCE === 'mock') return mockProducts.update(id, patch) ?? null;
    if (DATA_SOURCE === 'rest') { try { return await restProducts.update(id, patch); } catch { return null; } }
    const sb = getSupabase();
    const { data, error } = await sb.from('products').update(patch).eq('id', id).select('*').maybeSingle();
    if (error) throw new Error(error.message);
    return (data as ProductRow | null) ?? null;
  },

  remove: async (id: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') {
      for (const ph of mockPhotos.list().filter((p) => p.product_id === id)) mockPhotos.remove(ph.id);
      mockProducts.remove(id);
      return;
    }
    if (DATA_SOURCE === 'rest') { await restProducts.remove(id); return; }
    const sb = getSupabase();
    const { error } = await sb.from('products').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  reorder: async (ids: string[]): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mockProducts.reorder(ids); return; }
    if (DATA_SOURCE === 'rest') { await restProducts.reorder(ids); return; }
    const sb = getSupabase();
    await Promise.all(
      ids.map((id, i) => sb.from('products').update({ sort_order: (i + 1) * 10 }).eq('id', id)),
    );
  },

  setPublished: async (id: string, published: boolean): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mockProducts.setPublished(id, published); return; }
    if (DATA_SOURCE === 'rest') { await restProducts.setPublished(id, published); return; }
    const sb = getSupabase();
    const { error } = await sb.from('products').update({ published }).eq('id', id);
    if (error) throw new Error(error.message);
  },

  categories: async (): Promise<ProductCategoryRow[]> => adminProductCategories.list(),
  brands:     async (): Promise<BrandRow[]>            => adminProductBrands.list(),
};

export const adminProductCategories = {
  list: async (): Promise<ProductCategoryRow[]> => {
    if (DATA_SOURCE === 'mock') return mockCategories.list();
    if (DATA_SOURCE === 'rest') return restCategories.listAll();
    const sb = getSupabase();
    const { data, error } = await sb.from('product_categories').select('*').order('sort_order');
    if (error) throw new Error(error.message);
    return (data ?? []) as ProductCategoryRow[];
  },
  create: async (row: Omit<ProductCategoryRow, 'id'>): Promise<ProductCategoryRow> => {
    if (DATA_SOURCE === 'mock') return mockCategories.create(row);
    if (DATA_SOURCE === 'rest') return restCategories.create(row as Partial<ProductCategoryRow>);
    const sb = getSupabase();
    const { data, error } = await sb.from('product_categories').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return data as ProductCategoryRow;
  },
  update: async (id: string, patch: Partial<ProductCategoryRow>): Promise<ProductCategoryRow | null> => {
    if (DATA_SOURCE === 'mock') return mockCategories.update(id, patch) ?? null;
    if (DATA_SOURCE === 'rest') { try { return await restCategories.update(id, patch); } catch { return null; } }
    const sb = getSupabase();
    const { data, error } = await sb.from('product_categories').update(patch).eq('id', id).select('*').maybeSingle();
    if (error) throw new Error(error.message);
    return (data as ProductCategoryRow | null) ?? null;
  },
  remove: async (id: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mockCategories.remove(id); return; }
    if (DATA_SOURCE === 'rest') { await restCategories.remove(id); return; }
    const sb = getSupabase();
    const { error } = await sb.from('product_categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

export const adminProductBrands = {
  list: async (): Promise<BrandRow[]> => {
    if (DATA_SOURCE === 'mock') return mockBrands.list();
    if (DATA_SOURCE === 'rest') return restBrands.listAll();
    const sb = getSupabase();
    const { data, error } = await sb.from('brands').select('*').order('sort_order');
    if (error) throw new Error(error.message);
    return (data ?? []) as BrandRow[];
  },
  create: async (row: Omit<BrandRow, 'id'>): Promise<BrandRow> => {
    if (DATA_SOURCE === 'mock') return mockBrands.create(row);
    if (DATA_SOURCE === 'rest') return restBrands.create(row as Partial<BrandRow>);
    const sb = getSupabase();
    const { data, error } = await sb.from('brands').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return data as BrandRow;
  },
  update: async (id: string, patch: Partial<BrandRow>): Promise<BrandRow | null> => {
    if (DATA_SOURCE === 'mock') return mockBrands.update(id, patch) ?? null;
    if (DATA_SOURCE === 'rest') { try { return await restBrands.update(id, patch); } catch { return null; } }
    const sb = getSupabase();
    const { data, error } = await sb.from('brands').update(patch).eq('id', id).select('*').maybeSingle();
    if (error) throw new Error(error.message);
    return (data as BrandRow | null) ?? null;
  },
  remove: async (id: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mockBrands.remove(id); return; }
    if (DATA_SOURCE === 'rest') { await restBrands.remove(id); return; }
    const sb = getSupabase();
    const { error } = await sb.from('brands').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

export const adminProductPhotos = {
  listFor: async (productId: string): Promise<ProductPhotoRow[]> => {
    if (DATA_SOURCE === 'mock') {
      return mockPhotos.list()
        .filter((p) => p.product_id === productId)
        .sort((a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order);
    }
    if (DATA_SOURCE === 'rest') {
      return httpData<ProductPhotoRow[]>(`/api/products/${productId}/photos`);
    }
    const sb = getSupabase();
    const { data, error } = await sb
      .from('product_photos')
      .select('*')
      .eq('product_id', productId)
      .order('is_main', { ascending: false })
      .order('sort_order');
    if (error) throw new Error(error.message);
    return (data ?? []) as ProductPhotoRow[];
  },

  // Batch para la bandeja: un solo select por N productos.
  listForMany: async (productIds: readonly string[]): Promise<Map<string, ProductPhotoRow[]>> => {
    const out = new Map<string, ProductPhotoRow[]>();
    if (productIds.length === 0) return out;
    const rows: ProductPhotoRow[] = DATA_SOURCE === 'mock'
      ? mockPhotos.list().filter((p) => productIds.includes(p.product_id))
      : DATA_SOURCE === 'rest'
        ? await httpData<ProductPhotoRow[]>('/api/product-photos/batch', {
            method: 'POST',
            body: { product_ids: productIds },
          })
        : await (async () => {
          const sb = getSupabase();
          const { data, error } = await sb
            .from('product_photos')
            .select('*')
            .in('product_id', productIds as string[]);
          if (error) throw new Error(error.message);
          return (data ?? []) as ProductPhotoRow[];
        })();
    for (const ph of rows) {
      const arr = out.get(ph.product_id) ?? [];
      arr.push(ph);
      out.set(ph.product_id, arr);
    }
    for (const arr of out.values()) {
      arr.sort((a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order);
    }
    return out;
  },

  create: async (row: Omit<ProductPhotoRow, 'id'>): Promise<ProductPhotoRow> => {
    if (DATA_SOURCE === 'mock') return mockPhotos.create(row);
    if (DATA_SOURCE === 'rest') {
      return httpData<ProductPhotoRow>(`/api/products/${row.product_id}/photos`, {
        method: 'POST',
        body: row,
      });
    }
    const sb = getSupabase();
    const { data, error } = await sb.from('product_photos').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return data as ProductPhotoRow;
  },

  update: async (id: string, patch: Partial<ProductPhotoRow>): Promise<ProductPhotoRow | null> => {
    if (DATA_SOURCE === 'mock') return mockPhotos.update(id, patch) ?? null;
    if (DATA_SOURCE === 'rest') {
      try {
        return await httpData<ProductPhotoRow>(`/api/product-photos/${id}`, { method: 'PATCH', body: patch });
      } catch { return null; }
    }
    const sb = getSupabase();
    const { data, error } = await sb.from('product_photos').update(patch).eq('id', id).select('*').maybeSingle();
    if (error) throw new Error(error.message);
    return (data as ProductPhotoRow | null) ?? null;
  },

  remove: async (id: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') { mockPhotos.remove(id); return; }
    if (DATA_SOURCE === 'rest') {
      await http(`/api/product-photos/${id}`, { method: 'DELETE' });
      return;
    }
    const sb = getSupabase();
    const { error } = await sb.from('product_photos').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  reorder: async (productId: string, orderedIds: string[]): Promise<void> => {
    if (DATA_SOURCE === 'mock') {
      const rows = mockPhotos.list();
      const index = new Map(orderedIds.map((id, i) => [id, i]));
      for (const ph of rows) {
        if (ph.product_id !== productId) continue;
        const i = index.get(ph.id);
        if (i !== undefined) ph.sort_order = i * 10;
      }
      mockPhotos.replaceAll(rows);
      return;
    }
    if (DATA_SOURCE === 'rest') {
      await http(`/api/products/${productId}/photos/reorder`, {
        method: 'POST',
        body: { ids: orderedIds },
      });
      return;
    }
    const sb = getSupabase();
    await Promise.all(
      orderedIds.map((id, i) => sb.from('product_photos').update({ sort_order: i * 10 }).eq('id', id)),
    );
  },

  setMain: async (productId: string, photoId: string): Promise<void> => {
    if (DATA_SOURCE === 'mock') {
      const rows = mockPhotos.list();
      for (const ph of rows) {
        if (ph.product_id === productId) ph.is_main = ph.id === photoId;
      }
      mockPhotos.replaceAll(rows);
      return;
    }
    if (DATA_SOURCE === 'rest') {
      // El controller del backend ya desmarca las demás fotos del mismo producto.
      await httpData<ProductPhotoRow>(`/api/product-photos/${photoId}`, { method: 'PATCH', body: { is_main: true } });
      return;
    }
    const sb = getSupabase();
    const { error: e1 } = await sb
      .from('product_photos').update({ is_main: false }).eq('product_id', productId);
    if (e1) throw new Error(e1.message);
    const { error: e2 } = await sb
      .from('product_photos').update({ is_main: true }).eq('id', photoId);
    if (e2) throw new Error(e2.message);
  },
};

// Modalidades, para los filtros/panel: evita duplicados.
export const PRODUCT_MODES: readonly Mode[] = ['venta', 'arriendo'] as const;
