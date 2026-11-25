-- JR Componentes · Fase 1 · 0005_stats.sql
-- Funciones de estadisticas, solo accesibles para admin.
-- Tiempo de respuesta = first_response_at - created_at (llenado por trigger).

-- -----------------------------------------------------------------------------
-- stats_summary(period_days)
--   total                 : solicitudes del periodo
--   total_prev            : solicitudes del periodo anterior (para delta)
--   by_source             : {cotizador: n, formulario: n}
--   pending               : status = 'nueva' (sin limite de fecha)
--   avg_response_seconds  : promedio de first_response_at - created_at del periodo
--   avg_response_seconds_prev: idem periodo anterior
-- -----------------------------------------------------------------------------
create or replace function public.stats_summary(period_days int default 30)
returns jsonb
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  v_now         timestamptz := now();
  v_from        timestamptz;
  v_from_prev   timestamptz;
  v_result      jsonb;
begin
  if not public.is_admin() then
    raise exception 'No autorizado.' using errcode = '42501';
  end if;
  if period_days is null or period_days < 1 or period_days > 365 then
    period_days := 30;
  end if;
  v_from      := v_now - make_interval(days => period_days);
  v_from_prev := v_now - make_interval(days => period_days * 2);

  with
  cur as (
    select * from public.quote_requests
    where created_at >= v_from
  ),
  prev as (
    select * from public.quote_requests
    where created_at >= v_from_prev and created_at < v_from
  ),
  by_source as (
    select source, count(*)::int as n from cur group by source
  )
  select jsonb_build_object(
    'period_days',               period_days,
    'total',                     (select count(*) from cur),
    'total_prev',                (select count(*) from prev),
    'by_source',                 (select coalesce(jsonb_object_agg(source, n), '{}'::jsonb) from by_source),
    'pending',                   (select count(*) from public.quote_requests where status = 'nueva'),
    'avg_response_seconds',      (select extract(epoch from avg(first_response_at - created_at))
                                    from cur where first_response_at is not null),
    'avg_response_seconds_prev', (select extract(epoch from avg(first_response_at - created_at))
                                    from prev where first_response_at is not null)
  ) into v_result;

  return v_result;
end;
$$;

-- -----------------------------------------------------------------------------
-- stats_top_products(period_days, limit)
--   Ranking por COUNT DISTINCT request_id. Devuelve product_id, name, model,
--   main_photo_path y requests_count.
-- -----------------------------------------------------------------------------
create or replace function public.stats_top_products(period_days int default 30, _limit int default 5)
returns table (
  product_id        uuid,
  name              text,
  model             text,
  main_photo_path   text,
  requests_count    int
)
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  v_from timestamptz;
begin
  if not public.is_admin() then
    raise exception 'No autorizado.' using errcode = '42501';
  end if;
  if period_days is null or period_days < 1 or period_days > 365 then
    period_days := 30;
  end if;
  if _limit is null or _limit < 1 or _limit > 50 then
    _limit := 5;
  end if;
  v_from := now() - make_interval(days => period_days);

  return query
  select
    p.id,
    p.name,
    p.model,
    ( select ph.path
        from public.product_photos ph
       where ph.product_id = p.id
       order by ph.is_main desc, ph.sort_order asc
       limit 1 ) as main_photo_path,
    count(distinct i.request_id)::int as requests_count
  from public.quote_request_items i
  join public.quote_requests r on r.id = i.request_id
  join public.products p on p.id = i.product_id
  where r.created_at >= v_from
    and i.product_id is not null
  group by p.id, p.name, p.model
  order by requests_count desc, p.name asc
  limit _limit;
end;
$$;

-- -----------------------------------------------------------------------------
-- stats_by_modality(period_days)
-- -----------------------------------------------------------------------------
create or replace function public.stats_by_modality(period_days int default 30)
returns table (modality text, requests_count int)
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  v_from timestamptz;
begin
  if not public.is_admin() then
    raise exception 'No autorizado.' using errcode = '42501';
  end if;
  if period_days is null or period_days < 1 or period_days > 365 then
    period_days := 30;
  end if;
  v_from := now() - make_interval(days => period_days);

  return query
  select coalesce(r.modality, 'sin_definir') as modality, count(*)::int
  from public.quote_requests r
  where r.created_at >= v_from
  group by coalesce(r.modality, 'sin_definir')
  order by count(*) desc;
end;
$$;

-- -----------------------------------------------------------------------------
-- stats_by_branch(period_days)
-- Agrupa por location_id; si falta el join (sede eliminada), cae al snapshot
-- textual guardado en la solicitud. Devuelve el nombre para mostrar y el
-- location_id para que el panel pueda enlazar.
-- -----------------------------------------------------------------------------
create or replace function public.stats_by_branch(period_days int default 30)
returns table (location_id uuid, branch text, requests_count int)
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  v_from timestamptz;
begin
  if not public.is_admin() then
    raise exception 'No autorizado.' using errcode = '42501';
  end if;
  if period_days is null or period_days < 1 or period_days > 365 then
    period_days := 30;
  end if;
  v_from := now() - make_interval(days => period_days);

  return query
  select r.location_id,
         coalesce(l.city, r.branch_name_snapshot, 'Sin definir') as branch,
         count(*)::int
  from public.quote_requests r
  left join public.locations l on l.id = r.location_id
  where r.created_at >= v_from
  group by r.location_id, l.city, r.branch_name_snapshot
  order by count(*) desc;
end;
$$;

-- -----------------------------------------------------------------------------
-- Permisos
-- -----------------------------------------------------------------------------
revoke execute on function public.stats_summary(int)           from public;
revoke execute on function public.stats_top_products(int, int) from public;
revoke execute on function public.stats_by_modality(int)       from public;
revoke execute on function public.stats_by_branch(int)         from public;

grant  execute on function public.stats_summary(int)           to authenticated;
grant  execute on function public.stats_top_products(int, int) to authenticated;
grant  execute on function public.stats_by_modality(int)       to authenticated;
grant  execute on function public.stats_by_branch(int)         to authenticated;
-- Dentro de cada funcion is_admin() filtra: anon y editor reciben 42501.
