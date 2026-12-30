-- JR Componentes · Fase 1 · 0001_schema.sql
-- Extensiones, utilidades y todas las tablas de contenido / gestion.
-- Idioma: valores internos en espanol, columnas en ingles.

create extension if not exists pgcrypto;
create extension if not exists citext;

-- -----------------------------------------------------------------------------
-- updated_at trigger reutilizable
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- product_categories
-- -----------------------------------------------------------------------------
create table public.product_categories (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  slug         text not null unique,
  sort_order   int  not null default 0,
  published    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.product_categories (sort_order);
create trigger trg_product_categories_updated
  before update on public.product_categories
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- brands
-- -----------------------------------------------------------------------------
create table public.brands (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  slug         text not null unique,
  logo_path    text,
  sort_order   int  not null default 0,
  published    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.brands (sort_order);
create trigger trg_brands_updated
  before update on public.brands
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- products
-- -----------------------------------------------------------------------------
create table public.products (
  id                   uuid primary key default gen_random_uuid(),
  name                 text not null,
  model                text,
  slug                 text not null unique,
  category_id          uuid references public.product_categories(id) on delete restrict,
  brand_id             uuid references public.brands(id) on delete restrict,
  short_description    text check (short_description is null or char_length(short_description) <= 160),
  long_description     text,
  modes                text[] not null default array['venta']::text[]
    check (
      cardinality(modes) >= 1
      and modes <@ array['venta','arriendo']::text[]
    ),
  -- Clasificacion tecnica usada por el finder de /arriendo. Los literales
  -- deben coincidir con los de src/data/products.ts (Technology, ProductGroup).
  technology           text check (
    technology is null
    or technology in ('bateria','neumatico','electrico','hidraulico','cilindro')
  ),
  product_group        text check (
    product_group is null or product_group in ('torque','levante')
  ),
  capacity_tons        numeric,
  has_torque_units     boolean not null default true,
  key_specs            jsonb not null default '[]'::jsonb,
  chips                jsonb not null default '[]'::jsonb,
  -- Si es true, puede destacarse en el banner de inicio (FeaturedProductBanner).
  featured_banner      boolean not null default false,
  torque_min_nm        numeric,
  torque_max_nm        numeric,
  drive_size           text,
  rpm                  text,
  precision            text,
  weight_kg            numeric,
  actuation            text,
  safety_cert          text,
  calibration          text,
  dimensions           text,
  air_consumption      text,
  extra_specs          jsonb not null default '[]'::jsonb,
  applications         text[] not null default '{}',
  includes             text[] not null default '{}',
  datasheet_path       text,
  calibration_cert_path text,
  in_stock             boolean not null default true,
  featured             boolean not null default false,
  sort_order           int  not null default 0,
  published            boolean not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
create index on public.products (category_id);
create index on public.products (brand_id);
create index on public.products (sort_order);
create index on public.products (published);
create index on public.products using gin (modes);
create index on public.products (technology);
create index on public.products (product_group);
create index on public.products (featured_banner);
create trigger trg_products_updated
  before update on public.products
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- product_photos
-- -----------------------------------------------------------------------------
create table public.product_photos (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  path        text not null,
  alt         text,
  sort_order  int not null default 0,
  is_main     boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on public.product_photos (product_id, sort_order);
-- A lo mas una foto principal por producto
create unique index product_photos_one_main
  on public.product_photos (product_id)
  where is_main;
create trigger trg_product_photos_updated
  before update on public.product_photos
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- allies (carrusel de aliados)
-- -----------------------------------------------------------------------------
create table public.allies (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  logo_path    text,
  title        text not null,
  description  text,
  cta_label    text,
  cta_url      text,
  sort_order   int  not null default 0,
  published    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.allies (sort_order);
create trigger trg_allies_updated
  before update on public.allies
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- case_categories + cases (operaciones criticas)
-- -----------------------------------------------------------------------------
create table public.case_categories (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  slug         text not null unique,
  sort_order   int  not null default 0,
  published    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.case_categories (sort_order);
create trigger trg_case_categories_updated
  before update on public.case_categories
  for each row execute function public.set_updated_at();

create table public.cases (
  id            uuid primary key default gen_random_uuid(),
  client_name   text not null,
  sector        text,
  category_id   uuid references public.case_categories(id) on delete set null,
  description   text,
  logo_path     text,
  sort_order    int  not null default 0,
  published     boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index on public.cases (category_id);
create index on public.cases (sort_order);
create trigger trg_cases_updated
  before update on public.cases
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- videos
-- -----------------------------------------------------------------------------
create table public.videos (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  poster_path  text,
  video_path   text,
  video_url    text,
  sort_order   int  not null default 0,
  published    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (video_path is not null or video_url is not null)
);
create index on public.videos (sort_order);
create trigger trg_videos_updated
  before update on public.videos
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- locations (sedes)
-- -----------------------------------------------------------------------------
create table public.locations (
  id           uuid primary key default gen_random_uuid(),
  city         text not null,
  address      text,
  note         text,
  email        citext,
  phone        text,
  maps_url     text,
  sort_order   int  not null default 0,
  published    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.locations (sort_order);
create trigger trg_locations_updated
  before update on public.locations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- hero_slides
-- -----------------------------------------------------------------------------
create table public.hero_slides (
  id           uuid primary key default gen_random_uuid(),
  image_path   text not null,
  title        text,
  tagline      text,
  cta_label    text,
  sort_order   int  not null default 0,
  published    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.hero_slides (sort_order);
create trigger trg_hero_slides_updated
  before update on public.hero_slides
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- site_settings (fila unica: id = 1)
-- -----------------------------------------------------------------------------
create table public.site_settings (
  id                int primary key default 1 check (id = 1),
  whatsapp          text,
  phone             text,
  sales_email       citext,
  requests_email    citext,
  instagram_url     text,
  facebook_url      text,
  linkedin_url      text,
  hero_tagline      text,
  hero_cta          text,
  finder_title      text,
  finder_subtitle   text,
  allies_title      text,
  footer_tagline    text,
  updated_at        timestamptz not null default now()
);
create trigger trg_site_settings_updated
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- quote_requests + items
-- -----------------------------------------------------------------------------
create table public.quote_requests (
  id                 uuid primary key default gen_random_uuid(),
  source             text not null check (source in ('cotizador','formulario')),
  -- Modalidad del cotizador. Es independiente de products.modes.
  -- 'arriendo' = Arriendo por dias/meses
  -- 'compra'   = Compra directa
  -- 'servicio' = Calibracion / servicio
  -- nullable porque el formulario del final de la landing no la pide.
  modality           text check (modality in ('arriendo','compra','servicio')),
  -- Sucursal elegida: FK a locations + snapshot textual para no perder la
  -- referencia si la sede se elimina o renombra.
  location_id            uuid references public.locations(id) on delete set null,
  branch_name_snapshot   text,
  rut                text,
  name_role          text not null check (char_length(name_role) between 2 and 160),
  phone              text,
  email              citext not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company            text,
  region             text,
  city               text,
  subject            text,
  details            text,
  status             text not null default 'nueva' check (status in ('nueva','en_gestion','cerrada')),
  admin_notes        text,
  status_changed_at  timestamptz,
  first_response_at  timestamptz,
  created_at         timestamptz not null default now()
);
-- Para la bandeja y las estadisticas
create index on public.quote_requests (status, created_at desc);
create index on public.quote_requests (created_at desc);
create index on public.quote_requests (email);
create index on public.quote_requests (location_id);

create table public.quote_request_items (
  id                      uuid primary key default gen_random_uuid(),
  request_id              uuid not null references public.quote_requests(id) on delete cascade,
  product_id              uuid references public.products(id) on delete set null,
  product_name_snapshot   text not null,
  sort_order              int not null default 0,
  created_at              timestamptz not null default now()
);
create index on public.quote_request_items (request_id);
create index on public.quote_request_items (product_id);

-- Trigger: completa status_changed_at y first_response_at cuando cambia status
create or replace function public.quote_requests_on_status_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    new.status_changed_at := now();
    if old.status = 'nueva'
       and new.status <> 'nueva'
       and new.first_response_at is null then
      new.first_response_at := now();
    end if;
  end if;
  return new;
end;
$$;
create trigger trg_quote_requests_status
  before update on public.quote_requests
  for each row execute function public.quote_requests_on_status_change();

-- -----------------------------------------------------------------------------
-- admins
-- -----------------------------------------------------------------------------
create table public.admins (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  role           text not null check (role in ('admin','editor')),
  display_name   text,
  last_seen_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create trigger trg_admins_updated
  before update on public.admins
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Realtime: publicar quote_requests para el badge del menu
-- -----------------------------------------------------------------------------
alter publication supabase_realtime add table public.quote_requests;
