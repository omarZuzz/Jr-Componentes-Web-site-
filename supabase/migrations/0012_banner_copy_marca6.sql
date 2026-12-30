-- JR Componentes · 0012_banner_copy_marca6.sql
-- Añade products.banner_copy (copy alterno para FeaturedProductBanner) y
-- renombra la marca placeholder '[MARCA 5]' → '[MARCA 6]' para alinear con
-- la landing (la landing habla de 6 marcas; la 6ª queda como placeholder).

alter table public.products
  add column if not exists banner_copy text;

update public.brands
   set name = '[MARCA 6]',
       slug = 'marca-6'
 where slug = 'marca-5';

-- Si el producto de ejemplo todavía apunta por slug antiguo, actualizamos
-- su slug/nombre para mantener consistencia con src/data/products.ts.
update public.products
   set slug = 'marca6-novex-b9',
       name = replace(name, '[MARCA 5]', '[MARCA 6]')
 where slug = 'marca5-novex-b9';
