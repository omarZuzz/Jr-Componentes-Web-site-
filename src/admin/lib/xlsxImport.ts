// Importador de plantilla Excel para el catálogo de equipos.
// Parsea la hoja "Equipos" y valida cada fila contra marcas y categorías
// existentes en el sistema. Las imágenes NO se importan desde aquí: se cargan
// manualmente producto por producto en el editor.

import * as XLSX from 'xlsx';
import type {
  BrandRow,
  ExtraSpec,
  Mode,
  ProductCategoryRow,
  ProductRow,
} from '../../types/database';
import { slugify } from './slug';

// --- Encabezados esperados (en el mismo orden que la plantilla) -------------
// `key` es el nombre canónico interno; `aliases` son variantes aceptadas en la
// primera fila de la hoja (sin distinguir mayúsculas, acentos ni asteriscos).
type ColKey =
  | 'name' | 'model' | 'category' | 'brand' | 'slug'
  | 'short_description' | 'long_description'
  | 'drive_size' | 'rpm' | 'torque_min_nm' | 'torque_max_nm'
  | 'precision' | 'weight_kg' | 'actuation' | 'safety_cert'
  | 'calibration' | 'dimensions' | 'air_consumption'
  | 'extra_specs' | 'applications' | 'includes'
  | 'venta' | 'arriendo' | 'featured' | 'published';

const COLUMNS: { key: ColKey; aliases: string[] }[] = [
  { key: 'name',              aliases: ['nombre'] },
  { key: 'model',             aliases: ['modelo'] },
  { key: 'category',          aliases: ['categoria'] },
  { key: 'brand',             aliases: ['marca'] },
  { key: 'slug',              aliases: ['url publica', 'url', 'slug'] },
  { key: 'short_description', aliases: ['descripcion corta'] },
  { key: 'long_description',  aliases: ['descripcion completa', 'descripcion larga'] },
  { key: 'drive_size',        aliases: ['tamano de dado drive', 'tamano de dado', 'dado', 'drive'] },
  { key: 'rpm',               aliases: ['rpm velocidad', 'rpm', 'velocidad'] },
  { key: 'torque_min_nm',     aliases: ['torque minimo nm', 'torque min nm', 'torque min'] },
  { key: 'torque_max_nm',     aliases: ['torque maximo nm', 'torque max nm', 'torque max'] },
  { key: 'precision',         aliases: ['precision'] },
  { key: 'weight_kg',         aliases: ['peso kg', 'peso'] },
  { key: 'actuation',         aliases: ['accionamiento'] },
  { key: 'safety_cert',       aliases: ['certificacion de seguridad', 'certificacion seguridad'] },
  { key: 'calibration',       aliases: ['calibracion'] },
  { key: 'dimensions',        aliases: ['dimensiones'] },
  { key: 'air_consumption',   aliases: ['consumo de aire', 'consumo aire'] },
  { key: 'extra_specs',       aliases: ['especificaciones extra', 'specs extra'] },
  { key: 'applications',      aliases: ['aplicaciones'] },
  { key: 'includes',          aliases: ['incluye'] },
  { key: 'venta',             aliases: ['venta'] },
  { key: 'arriendo',          aliases: ['arriendo'] },
  { key: 'featured',          aliases: ['destacado'] },
  { key: 'published',         aliases: ['publicar', 'publicado'] },
];

// --- Resultados -------------------------------------------------------------

export type ImportIssue = { field: string; message: string };

export type ParsedRow = {
  rowIndex: number; // número de fila en la planilla (1-based, incluye encabezado)
  raw: Record<string, unknown>;
  errors: ImportIssue[];
  warnings: ImportIssue[];
  // Datos ya normalizados listos para persistir.
  data?: {
    product: Omit<
      ProductRow,
      | 'id' | 'created_at' | 'updated_at'
      | 'datasheet_path' | 'calibration_cert_path' | 'sort_order'
    >;
    categoryName: string;
    brandName: string;
    isUpdate: boolean; // true si el slug ya existe en la BD
  };
};

export type ParseResult = {
  rows: ParsedRow[];
  globalErrors: string[];
};

// --- Helpers ---------------------------------------------------------------

function normalize(s: unknown): string {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\*/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function coerceBool(v: unknown): boolean | null {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  const n = normalize(v);
  if (['si', 'sí', 's', 'yes', 'y', 'true', '1', 'x'].includes(n)) return true;
  if (['no', 'n', 'false', '0', '-'].includes(n)) return false;
  return null;
}

function coerceNumber(v: unknown): { ok: true; value: number | null } | { ok: false } {
  if (v === null || v === undefined || v === '') return { ok: true, value: null };
  if (typeof v === 'number' && Number.isFinite(v)) return { ok: true, value: v };
  const s = String(v).trim().replace(/\./g, '').replace(',', '.');
  // Soporta "100", "3,8", "1.250,50"
  const n = Number(s);
  if (Number.isFinite(n)) return { ok: true, value: n };
  // último intento: quitar sufijos (" kg", " Nm")
  const stripped = String(v).replace(/[^0-9.,-]/g, '').replace(/\./g, '').replace(',', '.');
  const n2 = Number(stripped);
  if (Number.isFinite(n2)) return { ok: true, value: n2 };
  return { ok: false };
}

function splitMulti(v: unknown): string[] {
  if (v === null || v === undefined) return [];
  return String(v)
    .split(/\r?\n|\||;/)
    .map((x) => x.trim())
    .filter(Boolean);
}

function parseExtraSpecs(v: unknown): { ok: true; value: ExtraSpec[] } | { ok: false } {
  if (v === null || v === undefined || String(v).trim() === '') return { ok: true, value: [] };
  const parts = splitMulti(v);
  const out: ExtraSpec[] = [];
  for (const p of parts) {
    const idx = p.indexOf(':');
    if (idx <= 0) return { ok: false };
    const label = p.slice(0, idx).trim();
    const value = p.slice(idx + 1).trim();
    if (!label || !value) return { ok: false };
    out.push({ label, value });
  }
  return { ok: true, value: out };
}

function headerIndex(sheet: XLSX.WorkSheet): Map<ColKey, number> | null {
  const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null, blankrows: false }) as unknown[][];
  if (!rows.length) return null;
  const header = rows[0] ?? [];
  const map = new Map<ColKey, number>();
  for (const col of COLUMNS) {
    const i = header.findIndex((h) => {
      const n = normalize(h);
      return col.aliases.some((a) => normalize(a) === n);
    });
    if (i >= 0) map.set(col.key, i);
  }
  return map;
}

// --- Entrada principal -----------------------------------------------------

export type ImportContext = {
  categories: ProductCategoryRow[];
  brands: BrandRow[];
  existingSlugs: Set<string>; // slugs ya en la BD
};

export async function parseWorkbook(file: File, ctx: ImportContext): Promise<ParseResult> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheetName = wb.SheetNames.find((n: string) => normalize(n) === 'equipos') ?? wb.SheetNames[0];
  if (!sheetName) return { rows: [], globalErrors: ['El archivo no contiene hojas.'] };
  const sheet = wb.Sheets[sheetName];

  const cols = headerIndex(sheet);
  if (!cols) return { rows: [], globalErrors: [`La hoja "${sheetName}" está vacía.`] };

  const missing: string[] = [];
  for (const key of ['name', 'category', 'brand', 'slug'] as ColKey[]) {
    if (!cols.has(key)) {
      const label = COLUMNS.find((c) => c.key === key)!.aliases[0];
      missing.push(label);
    }
  }
  if (missing.length) {
    return { rows: [], globalErrors: [`Faltan columnas obligatorias: ${missing.join(', ')}. Revisa la fila de encabezados.`] };
  }

  const rawRows: unknown[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null, blankrows: false }) as unknown[][];
  const dataRows = rawRows.slice(1);

  // Índices normalizados para lookup rápido.
  const catByName = new Map<string, ProductCategoryRow>();
  for (const c of ctx.categories) catByName.set(normalize(c.name), c);
  const brandByName = new Map<string, BrandRow>();
  for (const b of ctx.brands) brandByName.set(normalize(b.name), b);

  const seenSlugsInFile = new Set<string>();
  const out: ParsedRow[] = [];

  dataRows.forEach((r, i) => {
    // Fila completamente vacía: se ignora sin reportar.
    const anyValue = r.some((v) => v !== null && v !== undefined && String(v).trim() !== '');
    if (!anyValue) return;

    const get = (k: ColKey): unknown => {
      const idx = cols.get(k);
      return idx === undefined ? null : r[idx];
    };
    const raw: Record<string, unknown> = {};
    for (const col of COLUMNS) raw[col.key] = get(col.key);

    const errors: ImportIssue[] = [];
    const warnings: ImportIssue[] = [];

    const name = String(get('name') ?? '').trim();
    const model = String(get('model') ?? '').trim() || null;
    const catName = String(get('category') ?? '').trim();
    const brandName = String(get('brand') ?? '').trim();
    const slugRaw = String(get('slug') ?? '').trim();

    if (!name) errors.push({ field: 'Nombre', message: 'Campo obligatorio.' });
    else if (name.length > 160) errors.push({ field: 'Nombre', message: 'Máximo 160 caracteres.' });

    if (!catName) errors.push({ field: 'Categoría', message: 'Campo obligatorio.' });
    if (!brandName) errors.push({ field: 'Marca', message: 'Campo obligatorio.' });

    const category = catName ? catByName.get(normalize(catName)) : undefined;
    if (catName && !category) {
      const valid = ctx.categories.map((c) => c.name).join(', ') || '(ninguna cargada)';
      errors.push({ field: 'Categoría', message: `"${catName}" no existe. Válidas: ${valid}` });
    }
    const brand = brandName ? brandByName.get(normalize(brandName)) : undefined;
    if (brandName && !brand) {
      const valid = ctx.brands.map((b) => b.name).join(', ') || '(ninguna cargada)';
      errors.push({ field: 'Marca', message: `"${brandName}" no existe. Válidas: ${valid}` });
    }

    let slug = slugRaw ? slugify(slugRaw) : slugify(name);
    if (!slug) errors.push({ field: 'URL pública', message: 'Campo obligatorio.' });
    if (slug && !/^[a-z0-9-]+$/.test(slug)) {
      errors.push({ field: 'URL pública', message: 'Solo minúsculas, números y guiones.' });
    }
    if (slug && slugRaw && slugify(slugRaw) !== slugRaw) {
      warnings.push({ field: 'URL pública', message: `Normalizada a "${slug}".` });
    }
    if (slug && seenSlugsInFile.has(slug)) {
      errors.push({ field: 'URL pública', message: `Duplicada dentro del archivo ("${slug}").` });
    }
    seenSlugsInFile.add(slug);
    const isUpdate = slug ? ctx.existingSlugs.has(slug) : false;

    const shortDesc = String(get('short_description') ?? '').trim() || null;
    if (shortDesc && shortDesc.length > 160) {
      errors.push({ field: 'Descripción corta', message: 'Máximo 160 caracteres.' });
    }
    const longDesc = String(get('long_description') ?? '').trim() || null;

    const tmin = coerceNumber(get('torque_min_nm'));
    if (!tmin.ok) errors.push({ field: 'Torque mínimo', message: 'Debe ser un número.' });
    const tmax = coerceNumber(get('torque_max_nm'));
    if (!tmax.ok) errors.push({ field: 'Torque máximo', message: 'Debe ser un número.' });
    if (tmin.ok && tmax.ok && tmin.value != null && tmax.value != null && tmin.value > tmax.value) {
      warnings.push({ field: 'Torque', message: 'El torque mínimo es mayor que el máximo.' });
    }

    const weight = coerceNumber(get('weight_kg'));
    if (!weight.ok) errors.push({ field: 'Peso', message: 'Debe ser un número.' });

    const extra = parseExtraSpecs(get('extra_specs'));
    if (!extra.ok) {
      errors.push({
        field: 'Especificaciones extra',
        message: 'Formato esperado: "Etiqueta: valor" por línea o separado con "|".',
      });
    }

    const applications = splitMulti(get('applications'));
    const includes = splitMulti(get('includes'));

    const venta = coerceBool(get('venta'));
    const arriendo = coerceBool(get('arriendo'));
    if (venta === null) errors.push({ field: 'Venta', message: 'Usa "Sí" o "No".' });
    if (arriendo === null) errors.push({ field: 'Arriendo', message: 'Usa "Sí" o "No".' });
    const modes: Mode[] = [];
    if (venta) modes.push('venta');
    if (arriendo) modes.push('arriendo');
    if (venta !== null && arriendo !== null && modes.length === 0) {
      errors.push({ field: 'Modalidad', message: 'Debe estar al menos en Venta o Arriendo.' });
    }

    const featured = coerceBool(get('featured'));
    if (featured === null && get('featured') !== null && String(get('featured') ?? '').trim() !== '') {
      errors.push({ field: 'Destacado', message: 'Usa "Sí" o "No".' });
    }
    const published = coerceBool(get('published'));
    if (published === null && get('published') !== null && String(get('published') ?? '').trim() !== '') {
      errors.push({ field: 'Publicar', message: 'Usa "Sí" o "No".' });
    }

    const parsed: ParsedRow = {
      rowIndex: i + 2, // +2 porque la fila 1 es el encabezado y los i son 0-based
      raw,
      errors,
      warnings,
    };

    if (errors.length === 0 && category && brand) {
      parsed.data = {
        categoryName: category.name,
        brandName: brand.name,
        isUpdate,
        product: {
          name,
          model,
          slug,
          category_id: category.id,
          brand_id: brand.id,
          short_description: shortDesc,
          long_description: longDesc,
          modes: modes.length ? modes : ['venta'],
          // Campos clasificatorios nuevos: en el importador no los pedimos
          // aun. // TODO confirmar con el cliente que columnas se incluyen.
          technology: null,
          product_group: null,
          capacity_tons: null,
          has_torque_units: true,
          key_specs: [],
          chips: [],
          featured_banner: false,
          banner_copy: null,
          torque_min_nm: tmin.ok ? tmin.value : null,
          torque_max_nm: tmax.ok ? tmax.value : null,
          drive_size: String(get('drive_size') ?? '').trim() || null,
          rpm: String(get('rpm') ?? '').trim() || null,
          precision: String(get('precision') ?? '').trim() || null,
          weight_kg: weight.ok ? weight.value : null,
          actuation: String(get('actuation') ?? '').trim() || null,
          safety_cert: String(get('safety_cert') ?? '').trim() || null,
          calibration: String(get('calibration') ?? '').trim() || null,
          dimensions: String(get('dimensions') ?? '').trim() || null,
          air_consumption: String(get('air_consumption') ?? '').trim() || null,
          extra_specs: extra.ok ? extra.value : [],
          applications,
          includes,
          in_stock: true,
          featured: featured ?? false,
          // Default a borrador: el admin sube fotos y publica después.
          published: published ?? false,
        },
      };
    }
    out.push(parsed);
  });

  return { rows: out, globalErrors: [] };
}
