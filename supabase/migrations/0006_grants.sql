-- GRANTs para el rol anon/authenticated. Las policies RLS ya existen,
-- pero PostgREST exige permiso a nivel de tabla antes de evaluar RLS.

grant usage on schema public to anon, authenticated;

grant select on
  public.product_categories,
  public.brands,
  public.products,
  public.product_photos,
  public.allies,
  public.case_categories,
  public.cases,
  public.videos,
  public.locations,
  public.hero_slides,
  public.site_settings
to anon, authenticated;

-- Tablas de cotizaciones: insert publico via RPC, select solo staff.
grant insert on public.quote_requests, public.quote_request_items to anon, authenticated;
