-- JR Componentes · Fase 1 · seed.sql
-- Datos actuales de src/data/*.ts, listos para que la landing se vea igual
-- que hoy. Los productos de ejemplo llevan "[ejemplo]" en el nombre; el real
-- B-RAD Xtreme queda tal cual. Las fotos placeholder NO van: el frontend
-- dibuja los espacios "Foto por cargar" cuando hay < 5 fotos.
--
-- Idempotente: usa upsert por slug. Si corres el seed dos veces no duplica.

-- -----------------------------------------------------------------------------
-- product_categories
-- -----------------------------------------------------------------------------
insert into public.product_categories (name, slug, sort_order, published) values
  ('Torque a Bateria',       'bateria',    10, true),
  ('Torque Hidraulico',      'hidraulico', 20, true),
  ('Bombas y Accesorios',    'bombas',     30, true)
on conflict (slug) do update
  set name = excluded.name,
      sort_order = excluded.sort_order,
      published = excluded.published;

-- -----------------------------------------------------------------------------
-- brands
-- -----------------------------------------------------------------------------
insert into public.brands (name, slug, logo_path, sort_order, published) values
  ('RAD',        'rad',        'brands/rad/logo_rad.png',             10, true),
  ('TorsionX',   'torsionx',   'brands/torsionx/logo_torsionx.png',   20, true),
  ('Milwaukee',  'milwaukee',  'brands/milwaukee/logo_milwaukee.png', 30, true),
  ('Gedore',     'gedore',     'brands/gedore/logo_gedore.png',       40, true),
  ('Durapac',    'durapac',    'brands/durapac/durapac_logo.png',     45, true),
  ('[MARCA 6]',  'marca-6',    null,                                   50, true)
on conflict (slug) do update
  set name = excluded.name,
      logo_path = excluded.logo_path,
      sort_order = excluded.sort_order,
      published = excluded.published;

-- -----------------------------------------------------------------------------
-- products (8 productos: 1 real B-RAD + 7 de ejemplo)
-- -----------------------------------------------------------------------------
with cat as (
  select slug, id from public.product_categories
), br as (
  select slug, id from public.brands
)
-- Valores de technology / product_group / has_torque_units / modes
-- siguen el // TODO confirmar con el cliente de src/data/products.ts.
-- Durapac es el unico producto real de tipo cilindro de levante.
insert into public.products (
  name, model, slug, category_id, brand_id,
  short_description, modes,
  technology, product_group, capacity_tons, has_torque_units,
  key_specs, chips, featured_banner, banner_copy,
  torque_min_nm, torque_max_nm,
  drive_size, rpm, precision, weight_kg,
  sort_order, published, featured, in_stock
) values
  ('B-RAD Xtreme', '1500 / 2000-M', 'brad-xtreme-1500',
   (select id from cat where slug = 'bateria'),
   (select id from br  where slug = 'rad'),
   'Multiplicador neumatico de ciclo continuo con certificacion NFPA 70 NEC Clase I, Division 2 para zonas clasificadas.',
   array['venta','arriendo'],
   'bateria', 'torque', null, true,
   '[]'::jsonb, '[]'::jsonb, false, null,
   700, 4700, '1"', '12.0 RPM', '±3.0%', 6.1,
   10, true, true, true),

  ('[ejemplo] B-RAD Select', '5000-H', 'brad-select-5000',
   (select id from cat where slug = 'bateria'),
   (select id from br  where slug = 'rad'),
   'Pistola a bateria de alto torque para apernado controlado en faena. Pantalla OLED con registro de ciclos.',
   array['venta','arriendo'],
   'bateria', 'torque', null, true,
   '[]'::jsonb, '[]'::jsonb, false, null,
   1000, 6800, '1"', '8.0 RPM', '±4.0%', 7.4,
   20, true, false, true),

  ('[ejemplo] TorsionX RT', '7500-A', 'torsionx-rt-7500',
   (select id from cat where slug = 'hidraulico'),
   (select id from br  where slug = 'torsionx'),
   'Llave hidraulica cuadrada para bridas y pernos pesados. Incluye manguera de 10 m y acople rapido.',
   array['venta','arriendo'],
   'hidraulico', 'torque', null, true,
   '[]'::jsonb, '[]'::jsonb, false, null,
   1500, 10000, '1-1/2"', '—', '±3.5%', 9.2,
   30, true, false, true),

  ('[ejemplo] TorsionX HPX', '15-XL', 'torsionx-hpx-15',
   (select id from cat where slug = 'hidraulico'),
   (select id from br  where slug = 'torsionx'),
   'Hidraulica de alto rango para pernos de molino. Disenada para operacion continua en planta concentradora.',
   array['venta'],
   'hidraulico', 'torque', null, true,
   '[]'::jsonb, '[]'::jsonb, false, null,
   2700, 15000, '2-1/2"', '—', '±3.0%', 15.8,
   40, true, false, true),

  ('[ejemplo] Milwaukee M18', 'FORCE-LOGIC', 'milwaukee-m18-force',
   (select id from cat where slug = 'bateria'),
   (select id from br  where slug = 'milwaukee'),
   'Pistola a bateria M18 FUEL con control de torque y par de reaccion. Ideal para mantenimiento liviano en terreno.',
   array['venta','arriendo'],
   'bateria', 'torque', null, true,
   '[]'::jsonb, '[]'::jsonb, false, null,
   500, 3400, '3/4"', '15.0 RPM', '±5.0%', 4.9,
   50, true, false, true),

  ('[ejemplo] Gedore DremoTorq', 'DT-12000', 'gedore-dremotorq',
   (select id from cat where slug = 'hidraulico'),
   (select id from br  where slug = 'gedore'),
   'Llave hidraulica de ciclo continuo con cabeza intercambiable. Compatible con bombas electricas y neumaticas.',
   array['venta','arriendo'],
   'hidraulico', 'torque', null, true,
   '[]'::jsonb, '[]'::jsonb, false, null,
   2000, 12000, '1-1/2"', '—', '±3.0%', 12.6,
   60, true, false, true),

  ('[ejemplo] Gedore BombaSet', '700-E', 'gedore-bombaset-700',
   (select id from cat where slug = 'bombas'),
   (select id from br  where slug = 'gedore'),
   'Bomba electrica de doble etapa 700 bar con manguera, acoples y maletin. Accesorio para herramientas hidraulicas.',
   array['venta','arriendo'],
   'electrico', 'torque', null, false,
   '[]'::jsonb, '[]'::jsonb, false, null,
   0, 0, '—', '700 bar', '±2.0%', 18.3,
   70, true, false, true),

  ('[ejemplo] [MARCA 6] Novex', 'B9-PRO', 'marca6-novex-b9',
   (select id from cat where slug = 'bateria'),
   (select id from br  where slug = 'marca-6'),
   'Torque a bateria con telemetria integrada y respaldo cloud. Pensada para auditoria de apriete en mina subterranea.',
   array['venta'],
   'bateria', 'torque', null, true,
   '[]'::jsonb, '[]'::jsonb, false, null,
   1800, 9000, '1"', '10.0 RPM', '±2.5%', 8.5,
   80, true, false, true),

  ('Durapac Safety Lock', 'SDL 296PD', 'durapac-sdl-296pd',
   (select id from cat where slug = 'hidraulico'),
   (select id from br  where slug = 'durapac'),
   'Cilindro hidraulico de levante y sostenimiento con bloqueo mecanico de seguridad y traccion motorizada.',
   array['venta','arriendo'],
   'cilindro', 'levante', 200, false,
   '[
     {"label":"Capacidad de levante","value":"200 t"},
     {"label":"Modelo","value":"SDL 296PD"},
     {"label":"Tracción","value":"Motorizada"},
     {"label":"Seguridad","value":"Bloqueo mecánico"}
   ]'::jsonb,
   '[
     {"label":"Bloqueo mecánico seguro","red":true},
     {"label":"200 toneladas"},
     {"label":"Tracción motorizada"}
   ]'::jsonb, true,
   'Capacidad de levante: 200 Toneladas / Tracción motorizada, Gato hidráulico con bloqueo mecánico seguro, diseñado para el levante eficiente de camiones mineros y maquinaria pesada',
   0, 0, '—', '—', '—', 0,
   90, true, false, true)
on conflict (slug) do update
  set name              = excluded.name,
      model             = excluded.model,
      category_id       = excluded.category_id,
      brand_id          = excluded.brand_id,
      short_description = excluded.short_description,
      modes             = excluded.modes,
      technology        = excluded.technology,
      product_group     = excluded.product_group,
      capacity_tons     = excluded.capacity_tons,
      has_torque_units  = excluded.has_torque_units,
      key_specs         = excluded.key_specs,
      chips             = excluded.chips,
      featured_banner   = excluded.featured_banner,
      banner_copy       = excluded.banner_copy,
      torque_min_nm     = excluded.torque_min_nm,
      torque_max_nm     = excluded.torque_max_nm,
      drive_size        = excluded.drive_size,
      rpm               = excluded.rpm,
      precision         = excluded.precision,
      weight_kg         = excluded.weight_kg,
      sort_order        = excluded.sort_order,
      published         = excluded.published,
      featured          = excluded.featured,
      in_stock          = excluded.in_stock;

-- Foto real del B-RAD Xtreme (unica foto cargada; los demas espacios los
-- dibuja la landing como "Foto por cargar")
insert into public.product_photos (product_id, path, alt, sort_order, is_main)
select p.id, 'products/' || p.id || '/product.png',
       'B-RAD Xtreme 1500 / 2000-M — Vista principal', 0, true
from public.products p
where p.slug = 'brad-xtreme-1500'
  and not exists (
    select 1 from public.product_photos ph where ph.product_id = p.id
  );

-- Foto real del cilindro Durapac SDL 296PD.
insert into public.product_photos (product_id, path, alt, sort_order, is_main)
select p.id, 'products/' || p.id || '/durapac_sdl.png',
       'Durapac Safety Lock SDL 296PD — Vista principal', 0, true
from public.products p
where p.slug = 'durapac-sdl-296pd'
  and not exists (
    select 1 from public.product_photos ph where ph.product_id = p.id
  );

-- -----------------------------------------------------------------------------
-- allies
-- -----------------------------------------------------------------------------
insert into public.allies (name, logo_path, title, description, cta_label, cta_url, sort_order, published)
values
  ('RAD',       'allies/rad/logo_rad.png',             'Distribuidores Oficiales RAD',
   'Conoce la nueva serie inalambrica B-RAD Xtreme. Ciclos hasta un 55% mas rapidos en terreno y rangos de torque de hasta 15.000 Nm, entregados con certificado de calibracion ISO 17025. Stock disponible hoy.',
   'Ver potencia RAD', '#', 10, true),
  ('TorsionX',  'allies/torsionx/logo_torsionx.png',   'TorsionX y Sistemas Hidraulicos',
   'Dominamos las bridas de alta presion y los espacios confinados. Soluciones hidraulicas de perfil ultrabajo y cuadrante que superan los 44.095 Nm de fuerza operando hasta a 10.000 PSI.',
   'Ver equipos en accion', '#', 20, true),
  ('Milwaukee', 'allies/milwaukee/logo_milwaukee.png', 'Servicio Autorizado Milwaukee',
   'Protegemos tu inversion. Como Centro de Servicio Autorizado Milwaukee, ejecutamos garantias, mantenimientos preventivos y reparaciones exclusivas con repuestos originales.',
   'Conocer el laboratorio', '#', 30, true),
  ('Gedore',    'allies/gedore/logo_gedore.png',       'Especialistas Certificados Gedore',
   'La potencia sin control es un riesgo. Nuestros especialistas cuentan con certificacion directa de la fabrica para el ajuste, mantenimiento y calibracion de torquimetros bajo la estricta norma internacional ABNT NBR ISO 6789:2019.',
   'Ver proceso de calibracion', '#', 40, true);

-- -----------------------------------------------------------------------------
-- case_categories + cases
-- -----------------------------------------------------------------------------
insert into public.case_categories (name, slug, sort_order, published) values
  ('Mineria y OEM',              'mineria',    10, true),
  ('Ingenieria y montaje',       'ingenieria', 20, true),
  ('Energia naval y transporte', 'energia',    30, true)
on conflict (slug) do update
  set name = excluded.name,
      sort_order = excluded.sort_order,
      published = excluded.published;

with cc as (select slug, id from public.case_categories)
insert into public.cases (client_name, sector, category_id, sort_order, published) values
  ('FINNING',       'OEM & Mineria',           (select id from cc where slug = 'mineria'), 10, true),
  ('KOMATSU',       'OEM & Mineria',           (select id from cc where slug = 'mineria'), 20, true),
  ('VULCO (WEIR)',  'Procesamiento Mineral',   (select id from cc where slug = 'mineria'), 30, true),
  ('BAILAC',        'Servicios Mineros',       (select id from cc where slug = 'mineria'), 40, true),
  ('OTRACO',        'Gestion Neumaticos CAEX', (select id from cc where slug = 'mineria'), 50, true),
  ('ICV',           'Mineria y Mov. Tierra',   (select id from cc where slug = 'mineria'), 60, true),
  ('MINE PARTNER',  'Soporte Minero',          (select id from cc where slug = 'mineria'), 70, true);

-- -----------------------------------------------------------------------------
-- videos (los .mp4 reales estan pendientes; dejamos published=false con un
-- video_url placeholder para no romper el check, hasta que suban los mp4)
-- -----------------------------------------------------------------------------
insert into public.videos (title, poster_path, video_url, sort_order, published) values
  ('Potencia B-RAD en terreno', 'videos/posters/video1_poster.jpg', 'about:blank', 10, false),
  ('Hay que saber hablar',      'videos/posters/video2_poster.jpg', 'about:blank', 20, false),
  ('Tenemos stock',             'videos/posters/video3_poster.jpg', 'about:blank', 30, false);

-- -----------------------------------------------------------------------------
-- locations
-- -----------------------------------------------------------------------------
insert into public.locations (city, address, note, email, sort_order, published) values
  ('Antofagasta', 'Vallenar 958',                'Casa matriz · Flota activa',   null,                          10, true),
  ('Calama',      'El Abra 1095, Galpon 2',      'Atencion a faenas norte',      null,                          20, true),
  ('Santiago',    'Principe de Gales 5921',      'ventas@jrcomponentes.cl',      'ventas@jrcomponentes.cl',     30, true);

-- -----------------------------------------------------------------------------
-- hero_slides (1 diapositiva: la imagen del hero ya trae el texto)
-- -----------------------------------------------------------------------------
insert into public.hero_slides (image_path, title, tagline, cta_label, sort_order, published) values
  ('site/hero/hero.jpg', null, null, null, 10, true);

-- -----------------------------------------------------------------------------
-- site_settings (fila unica)
-- -----------------------------------------------------------------------------
insert into public.site_settings (
  id, whatsapp, phone, sales_email, requests_email,
  instagram_url, facebook_url, linkedin_url,
  hero_tagline, hero_cta, finder_title, finder_subtitle, allies_title, footer_tagline
) values (
  1,
  '+56 9 0000 0000',
  '+56 2 0000 0000',
  'ventas@jrcomponentes.cl',
  'ventas@jrcomponentes.cl',
  null, null, null,
  'Torque calibrado, listo para faena.',
  'Ver catalogo',
  'Encuentra el equipo exacto',
  'Filtra por categoria, marca o rango de torque.',
  'Nuestros aliados',
  'Potencia calibrada en terreno.'
)
on conflict (id) do update
  set whatsapp        = excluded.whatsapp,
      phone           = excluded.phone,
      sales_email     = excluded.sales_email,
      requests_email  = excluded.requests_email,
      hero_tagline    = excluded.hero_tagline,
      hero_cta        = excluded.hero_cta,
      finder_title    = excluded.finder_title,
      finder_subtitle = excluded.finder_subtitle,
      allies_title    = excluded.allies_title,
      footer_tagline  = excluded.footer_tagline;
