// Semilla de las colecciones mock a partir de src/data/*.ts.
// Devuelve filas con la MISMA forma que las tablas de Supabase (snake_case,
// campos en ingles). El mapeo a los tipos de UI (Product en espanol, etc.)
// vive en los modulos api/*.ts.

import { PRODUCTS, CATEGORIA_LABEL } from '../../../data/products';
import { ALLIES } from '../../../data/allies';
import { CLIENTS, CASE_CHIPS } from '../../../data/cases';
import { REEL_VIDEOS } from '../../../data/videos';
import { LOCATIONS } from '../../../data/locations';
import type {
  ProductRow,
  ProductPhotoRow,
  ProductCategoryRow,
  BrandRow,
  AllyRow,
  CaseRow,
  CaseCategoryRow,
  VideoRow,
  LocationRow,
  HeroSlideRow,
  SiteSettingsRow,
  Mode,
} from '../../../types/database';

const now = () => new Date().toISOString();

function uuidFrom(ns: string, key: string): string {
  // ID determinista por namespace+clave: el mock no cambia entre recargas.
  let h = 0;
  const s = `${ns}:${key}`;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  const hex = (Math.abs(h).toString(16) + '0000000000').slice(0, 10);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12).padEnd(4, '0')}-4000-8000-${hex.padEnd(12, '0').slice(0, 12)}`;
}

export function seedCategories(): ProductCategoryRow[] {
  const slugs = ['bateria', 'hidraulico', 'bombas'] as const;
  return slugs.map((slug, i) => ({
    id: uuidFrom('category', slug),
    name: CATEGORIA_LABEL[slug],
    slug,
    sort_order: (i + 1) * 10,
    published: true,
    created_at: now(),
    updated_at: now(),
  }));
}

const BRAND_LOGOS: Record<string, string> = {
  rad: '/assets/logo_rad.png',
  torsionx: '/assets/logo_torsionx.png',
  milwaukee: '/assets/logo_milwaukee.png',
  gedore: '/assets/logo_gedore.png',
  durapac: '/assets/durapac_logo.png',
  'marca-6': '',
};

function brandSlug(name: string): string {
  if (name === '[MARCA 6]') return 'marca-6';
  return name.toLowerCase();
}

export function seedBrands(): BrandRow[] {
  const names = ['RAD', 'TorsionX', 'Milwaukee', 'Gedore', 'Durapac', '[MARCA 6]'];
  return names.map((name, i) => {
    const slug = brandSlug(name);
    return {
      id: uuidFrom('brand', slug),
      name,
      slug,
      logo_path: BRAND_LOGOS[slug] || null,
      sort_order: (i + 1) * 10,
      published: true,
      created_at: now(),
      updated_at: now(),
    };
  });
}

export function seedProducts(): ProductRow[] {
  const brands = seedBrands();
  const cats = seedCategories();
  const brandId = (name: string) =>
    brands.find((b) => b.slug === brandSlug(name))?.id ?? null;
  const catId = (slug: string) => cats.find((c) => c.slug === slug)?.id ?? null;

  return PRODUCTS.map((p, i) => {
    // modes viene del producto; si no, deducimos del flag heredado
    // disponibleArriendo para no romper productos antiguos.
    const modes: Mode[] =
      p.modes && p.modes.length > 0
        ? (p.modes as Mode[])
        : p.disponibleArriendo
          ? ['venta', 'arriendo']
          : ['venta'];
    return {
      id: uuidFrom('product', p.id),
      name: p.nombre,
      model: p.modelo,
      slug: p.id,
      category_id: catId(p.categorias[0] ?? 'bateria'),
      brand_id: brandId(p.marca),
      short_description: p.descripcion,
      long_description: p.longDescription ?? null,
      modes,
      technology: p.technology,
      product_group: p.group,
      capacity_tons: p.capacityTons,
      has_torque_units: p.hasTorqueUnits,
      key_specs: p.keySpecs ?? [],
      chips: p.chips ?? [],
      featured_banner: p.featuredBanner,
      banner_copy: p.bannerCopy ?? null,
      torque_min_nm: p.torqueMinNm,
      torque_max_nm: p.torqueMaxNm,
      drive_size: p.driveSize,
      rpm: p.rpm,
      precision: p.precision,
      weight_kg: p.pesoKg,
      actuation: p.specs?.accionamiento ?? null,
      safety_cert: p.specs?.certificacionSeguridad ?? null,
      calibration: p.specs?.calibracion ?? null,
      dimensions: p.specs?.dimensiones ?? null,
      air_consumption: p.specs?.consumoAire ?? null,
      extra_specs: [],
      applications: p.applications ?? [],
      includes: p.includes ?? [],
      datasheet_path: p.datasheetUrl ?? null,
      calibration_cert_path: p.calibrationCertUrl ?? null,
      in_stock: true,
      featured: i === 0,
      sort_order: (i + 1) * 10,
      published: true,
      created_at: now(),
      updated_at: now(),
    };
  });
}

export function seedProductPhotos(): ProductPhotoRow[] {
  // Fotos reales conocidas. Para los demas productos la landing dibuja
  // los espacios "Foto por cargar".
  const products = seedProducts();
  const out: ProductPhotoRow[] = [];
  const addMain = (slug: string, path: string) => {
    const p = products.find((x) => x.slug === slug);
    if (!p) return;
    out.push({
      id: uuidFrom('photo', p.id),
      product_id: p.id,
      path,
      alt: `${p.name} ${p.model ?? ''} — Vista principal`.trim(),
      sort_order: 0,
      is_main: true,
      created_at: now(),
      updated_at: now(),
    });
  };
  addMain('brad-xtreme-1500', '/assets/product.png');
  addMain('durapac-sdl-296pd', '/assets/durapac_sdl.png');
  return out;
}

export function seedAllies(): AllyRow[] {
  return ALLIES.map((a, i) => ({
    id: uuidFrom('ally', a.id),
    name: a.logoAlt,
    logo_path: a.logo,
    title: a.title,
    description: a.description,
    cta_label: a.cta,
    cta_url: a.href,
    sort_order: (i + 1) * 10,
    published: true,
    created_at: now(),
    updated_at: now(),
  }));
}

export function seedCaseCategories(): CaseCategoryRow[] {
  return CASE_CHIPS
    .filter((c) => c.id !== 'todos')
    .map((c, i) => ({
      id: uuidFrom('case_category', c.id),
      name: c.label,
      slug: c.id,
      sort_order: (i + 1) * 10,
      published: true,
      created_at: now(),
      updated_at: now(),
    }));
}

export function seedCases(): CaseRow[] {
  const cats = seedCaseCategories();
  return CLIENTS.map((c, i) => ({
    id: uuidFrom('case', `${c.name}-${i}`),
    client_name: c.name,
    sector: c.sector,
    category_id: cats.find((cc) => cc.slug === c.category)?.id ?? null,
    description: null,
    logo_path: null,
    sort_order: (i + 1) * 10,
    published: true,
    created_at: now(),
    updated_at: now(),
  }));
}

export function seedVideos(): VideoRow[] {
  return REEL_VIDEOS.map((v, i) => ({
    id: uuidFrom('video', v.title),
    title: v.title,
    poster_path: v.poster,
    video_path: null,
    video_url: v.src,
    sort_order: (i + 1) * 10,
    published: v.src !== null,
    created_at: now(),
    updated_at: now(),
  }));
}

export function seedLocations(): LocationRow[] {
  return LOCATIONS.map((l, i) => ({
    id: uuidFrom('location', l.city),
    city: l.city,
    address: l.address,
    note: l.note,
    email: l.noteHref?.startsWith('mailto:')
      ? l.noteHref.slice('mailto:'.length)
      : null,
    phone: null,
    maps_url: null,
    sort_order: (i + 1) * 10,
    published: true,
    created_at: now(),
    updated_at: now(),
  }));
}

export function seedHeroSlides(): HeroSlideRow[] {
  return [
    {
      id: uuidFrom('hero', 'default'),
      image_path: '/assets/hero.jpg',
      title: null,
      tagline: null,
      cta_label: null,
      sort_order: 10,
      published: true,
      created_at: now(),
      updated_at: now(),
    },
  ];
}

export function seedSiteSettings(): SiteSettingsRow {
  return {
    id: 1,
    whatsapp: '+56931148732',
    phone: '+56 2 0000 0000',
    sales_email: 'ventas@jrcomponentes.cl',
    requests_email: 'ventas@jrcomponentes.cl',
    instagram_url: null,
    facebook_url: null,
    linkedin_url: null,
    hero_tagline: 'Torque calibrado, listo para faena.',
    hero_cta: 'Ver catalogo',
    finder_title: 'ENCUENTRA EL EQUIPO EXACTO.',
    finder_subtitle:
      'Filtra por tecnología y capacidad. Cada equipo se entrega probado y con respaldo técnico.',
    allies_title: 'Nuestros aliados',
    footer_tagline: 'Potencia calibrada en terreno.',
    updated_at: now(),
  };
}
