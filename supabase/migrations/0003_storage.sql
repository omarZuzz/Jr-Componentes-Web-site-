-- JR Componentes · Fase 1 · 0003_storage.sql
-- Buckets publicos de lectura, escritura solo para staff.

insert into storage.buckets (id, name, public)
  values
    ('products', 'products', true),
    ('brands',   'brands',   true),
    ('allies',   'allies',   true),
    ('videos',   'videos',   true),
    ('site',     'site',     true)
on conflict (id) do nothing;

-- Lectura publica a todos los buckets del proyecto
create policy storage_jr_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('products','brands','allies','videos','site'));

-- Escritura (insert/update/delete) solo staff. Delete lo dejamos a staff
-- porque al borrar un registro el panel debe poder limpiar sus archivos
-- (el requisito de solo-admin se refiere a filas, no a archivos).
create policy storage_jr_staff_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('products','brands','allies','videos','site')
    and public.is_staff()
  );

create policy storage_jr_staff_update on storage.objects
  for update to authenticated
  using (
    bucket_id in ('products','brands','allies','videos','site')
    and public.is_staff()
  )
  with check (
    bucket_id in ('products','brands','allies','videos','site')
    and public.is_staff()
  );

create policy storage_jr_staff_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('products','brands','allies','videos','site')
    and public.is_staff()
  );
