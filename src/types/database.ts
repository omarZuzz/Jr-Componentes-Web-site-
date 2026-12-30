// Tipos de la base de datos de Supabase.
//
// Escrito a mano; reemplazar con `supabase gen types` cuando tengamos acceso
// al proyecto. Refleja la version AJUSTADA del schema (cardinality en modes,
// is_staff, first_response_at, quote_request_items).

export type Mode = 'venta' | 'arriendo';
// Clasificacion tecnica usada por el finder de /arriendo. Debe coincidir
// con los literales de src/data/products.ts.
export type Technology = 'bateria' | 'neumatico' | 'electrico' | 'hidraulico' | 'cilindro';
export type ProductGroup = 'torque' | 'levante';
export type KeySpec = { label: string; value: string };
export type ProductChip = { label: string; red?: boolean };
// La modalidad del cotizador es independiente de products.modes.
export type QuoteModality = 'arriendo' | 'compra' | 'servicio';
export type QuoteSource = 'cotizador' | 'formulario';
export type QuoteStatus = 'nueva' | 'en_gestion' | 'cerrada';
export type AdminRole = 'admin' | 'editor';

export type ExtraSpec = { label: string; value: string };

export type Timestamps = {
  created_at: string;
  updated_at: string;
};

export type ProductCategoryRow = Timestamps & {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  published: boolean;
};

export type BrandRow = Timestamps & {
  id: string;
  name: string;
  slug: string;
  logo_path: string | null;
  sort_order: number;
  published: boolean;
};

export type ProductRow = Timestamps & {
  id: string;
  name: string;
  model: string | null;
  slug: string;
  category_id: string | null;
  brand_id: string | null;
  short_description: string | null;
  long_description: string | null;
  modes: Mode[];
  technology: Technology | null;
  product_group: ProductGroup | null;
  capacity_tons: number | null;
  has_torque_units: boolean;
  key_specs: KeySpec[];
  chips: ProductChip[];
  featured_banner: boolean;
  banner_copy: string | null;
  torque_min_nm: number | null;
  torque_max_nm: number | null;
  drive_size: string | null;
  rpm: string | null;
  precision: string | null;
  weight_kg: number | null;
  actuation: string | null;
  safety_cert: string | null;
  calibration: string | null;
  dimensions: string | null;
  air_consumption: string | null;
  extra_specs: ExtraSpec[];
  applications: string[];
  includes: string[];
  datasheet_path: string | null;
  calibration_cert_path: string | null;
  in_stock: boolean;
  featured: boolean;
  sort_order: number;
  published: boolean;
};

export type ProductPhotoRow = Timestamps & {
  id: string;
  product_id: string;
  path: string;
  alt: string | null;
  sort_order: number;
  is_main: boolean;
};

export type AllyRow = Timestamps & {
  id: string;
  name: string;
  logo_path: string | null;
  title: string;
  description: string | null;
  cta_label: string | null;
  cta_url: string | null;
  sort_order: number;
  published: boolean;
};

export type CaseCategoryRow = Timestamps & {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  published: boolean;
};

export type CaseRow = Timestamps & {
  id: string;
  client_name: string;
  sector: string | null;
  category_id: string | null;
  description: string | null;
  logo_path: string | null;
  sort_order: number;
  published: boolean;
};

export type VideoRow = Timestamps & {
  id: string;
  title: string;
  poster_path: string | null;
  video_path: string | null;
  video_url: string | null;
  sort_order: number;
  published: boolean;
};

export type LocationRow = Timestamps & {
  id: string;
  city: string;
  address: string | null;
  note: string | null;
  email: string | null;
  phone: string | null;
  maps_url: string | null;
  sort_order: number;
  published: boolean;
};

export type HeroSlideRow = Timestamps & {
  id: string;
  image_path: string;
  title: string | null;
  tagline: string | null;
  cta_label: string | null;
  sort_order: number;
  published: boolean;
};

export type SiteSettingsRow = {
  id: 1;
  whatsapp: string | null;
  phone: string | null;
  sales_email: string | null;
  requests_email: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  linkedin_url: string | null;
  hero_tagline: string | null;
  hero_cta: string | null;
  finder_title: string | null;
  finder_subtitle: string | null;
  allies_title: string | null;
  footer_tagline: string | null;
  updated_at: string;
};

export type QuoteRequestRow = {
  id: string;
  source: QuoteSource;
  modality: QuoteModality | null;
  location_id: string | null;
  branch_name_snapshot: string | null;
  rut: string | null;
  name_role: string;
  phone: string | null;
  email: string;
  company: string | null;
  region: string | null;
  city: string | null;
  subject: string | null;
  details: string | null;
  status: QuoteStatus;
  admin_notes: string | null;
  status_changed_at: string | null;
  first_response_at: string | null;
  created_at: string;
};

export type QuoteRequestItemRow = {
  id: string;
  request_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  sort_order: number;
  created_at: string;
};

export type AdminRow = Timestamps & {
  user_id: string;
  role: AdminRole;
  display_name: string | null;
  last_seen_at: string | null;
};

// Payload que recibe la RPC submit_quote_request.
export type SubmitQuotePayload = {
  source: QuoteSource;
  modality?: QuoteModality | null;
  location_id?: string | null;
  branch_name_snapshot?: string | null;
  rut?: string | null;
  name_role: string;
  phone?: string | null;
  email: string;
  company?: string | null;
  region?: string | null;
  city?: string | null;
  subject?: string | null;
  details?: string | null;
  website?: string; // honeypot: debe venir vacio o ausente
  items: Array<{
    product_id?: string | null;
    product_name: string;
    sort_order?: number;
  }>;
};
