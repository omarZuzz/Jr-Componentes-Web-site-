-- Las tablas de contenido ya tenian GRANT select a anon/authenticated (0006),
-- pero faltaban INSERT/UPDATE/DELETE a authenticated para que el panel pueda
-- gestionarlas. Las RLS de 0002 siguen filtrando a staff/admin segun accion.

grant insert, update, delete on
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
to authenticated;
