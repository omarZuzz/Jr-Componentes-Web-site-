-- JR Componentes · Fase 1 · 0002_rls.sql
-- Row Level Security: helpers + politicas por tabla.

-- -----------------------------------------------------------------------------
-- Helpers: is_admin / is_staff (editor OR admin)
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where user_id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where user_id = auth.uid() and role in ('admin','editor')
  );
$$;

revoke execute on function public.is_admin()  from public;
revoke execute on function public.is_staff()  from public;
grant  execute on function public.is_admin()  to anon, authenticated;
grant  execute on function public.is_staff()  to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Habilitar RLS en todas las tablas
-- -----------------------------------------------------------------------------
alter table public.product_categories  enable row level security;
alter table public.brands               enable row level security;
alter table public.products             enable row level security;
alter table public.product_photos       enable row level security;
alter table public.allies               enable row level security;
alter table public.case_categories      enable row level security;
alter table public.cases                enable row level security;
alter table public.videos               enable row level security;
alter table public.locations            enable row level security;
alter table public.hero_slides          enable row level security;
alter table public.site_settings        enable row level security;
alter table public.quote_requests       enable row level security;
alter table public.quote_request_items  enable row level security;
alter table public.admins               enable row level security;

-- -----------------------------------------------------------------------------
-- Patron de contenido:
--   anon          -> SELECT solo published = true
--   authenticated -> SELECT solo published = true (publico no-admin)
--   staff         -> SELECT total, INSERT, UPDATE (sin DELETE)
--   admin         -> DELETE y todo lo demas
-- product_photos no tiene "published" propio: hereda del producto.
-- -----------------------------------------------------------------------------

-- Macro manual para cada tabla de contenido con "published":
do $$
declare
  t text;
  tables text[] := array[
    'product_categories','brands','products','allies',
    'case_categories','cases','videos','locations','hero_slides'
  ];
begin
  foreach t in array tables loop
    execute format($f$
      create policy %1$I on public.%2$I
        for select to anon, authenticated
        using (published = true);
      create policy %3$I on public.%2$I
        for select to authenticated
        using (public.is_staff());
      create policy %4$I on public.%2$I
        for insert to authenticated
        with check (public.is_staff());
      create policy %5$I on public.%2$I
        for update to authenticated
        using (public.is_staff())
        with check (public.is_staff());
      create policy %6$I on public.%2$I
        for delete to authenticated
        using (public.is_admin());
    $f$,
      t || '_public_select',  t,
      t || '_staff_select',
      t || '_staff_insert',
      t || '_staff_update',
      t || '_admin_delete'
    );
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- product_photos: lectura si el producto esta publicado
-- -----------------------------------------------------------------------------
create policy product_photos_public_select on public.product_photos
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_photos.product_id and p.published = true
    )
  );
create policy product_photos_staff_select on public.product_photos
  for select to authenticated
  using (public.is_staff());
create policy product_photos_staff_insert on public.product_photos
  for insert to authenticated
  with check (public.is_staff());
create policy product_photos_staff_update on public.product_photos
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());
create policy product_photos_admin_delete on public.product_photos
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- site_settings: anon/authenticated SELECT; staff UPDATE (sin INSERT ni DELETE)
-- -----------------------------------------------------------------------------
create policy site_settings_public_select on public.site_settings
  for select to anon, authenticated
  using (true);
create policy site_settings_staff_update on public.site_settings
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff() and id = 1);

-- -----------------------------------------------------------------------------
-- quote_requests: anon solo INSERT; staff SELECT/UPDATE; admin DELETE
-- Nota: el INSERT se hace exclusivamente via RPC submit_quote_request (0004),
-- que fuerza status='nueva' y aplica rate limit. La politica aqui queda por
-- defensa en profundidad (si alguien llamara al INSERT directo).
-- -----------------------------------------------------------------------------
create policy quote_requests_anon_insert on public.quote_requests
  for insert to anon, authenticated
  with check (status = 'nueva');

create policy quote_requests_staff_select on public.quote_requests
  for select to authenticated
  using (public.is_staff());
create policy quote_requests_staff_update on public.quote_requests
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());
create policy quote_requests_admin_delete on public.quote_requests
  for delete to authenticated
  using (public.is_admin());

create policy quote_request_items_anon_insert on public.quote_request_items
  for insert to anon, authenticated
  with check (true);
create policy quote_request_items_staff_select on public.quote_request_items
  for select to authenticated
  using (public.is_staff());
create policy quote_request_items_admin_delete on public.quote_request_items
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- admins: cada usuario lee su propia fila (para useAdmin); admin ve/edita todas.
-- -----------------------------------------------------------------------------
create policy admins_self_select on public.admins
  for select to authenticated
  using (user_id = auth.uid());
create policy admins_admin_select on public.admins
  for select to authenticated
  using (public.is_admin());
create policy admins_admin_insert on public.admins
  for insert to authenticated
  with check (public.is_admin());
create policy admins_admin_update on public.admins
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
create policy admins_admin_delete on public.admins
  for delete to authenticated
  using (public.is_admin());
