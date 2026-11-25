-- JR Componentes · Fase 1 · 0004_rpc_submit_quote.sql
-- RPC publica para enviar solicitudes de cotizacion.
--
-- Entrada: payload jsonb con campos del formulario + "items": [ {product_id?, product_name} ].
-- Honeypot: campo "website" DEBE venir vacio o ausente.
-- Rate limit: maximo 5 solicitudes del mismo email en la ultima hora.
-- Fuerza status='nueva'; devuelve el id de la solicitud.
--
-- TODO (Fase posterior): validacion de Cloudflare Turnstile. No puede hacerse
-- aqui porque la RPC no debe hacer fetch externo; se hara con una Edge
-- Function que valide el token contra Cloudflare y luego llame a esta RPC.

create or replace function public.submit_quote_request(payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id              uuid;
  v_source          text;
  v_modality        text;
  v_location_id     uuid;
  v_branch_snapshot text;
  v_name_role       text;
  v_email           text;
  v_honeypot        text;
  v_recent_count    int;
  v_items           jsonb;
  v_item            jsonb;
begin
  -- Honeypot
  v_honeypot := nullif(trim(coalesce(payload->>'website','')), '');
  if v_honeypot is not null then
    -- Mensaje generico; silenciosamente rechazamos.
    raise exception 'No pudimos procesar tu solicitud.' using errcode = '22023';
  end if;

  -- Campos obligatorios minimos
  v_source    := coalesce(payload->>'source', 'formulario');
  if v_source not in ('cotizador','formulario') then
    raise exception 'Origen invalido.' using errcode = '22023';
  end if;

  v_modality  := nullif(payload->>'modality', '');
  if v_modality is not null and v_modality not in ('arriendo','compra','servicio') then
    raise exception 'Modalidad invalida.' using errcode = '22023';
  end if;

  -- Sucursal: location_id opcional (si viene, debe existir); snapshot textual.
  v_location_id := nullif(payload->>'location_id', '')::uuid;
  if v_location_id is not null then
    if not exists (select 1 from public.locations where id = v_location_id) then
      raise exception 'Sucursal invalida.' using errcode = '22023';
    end if;
  end if;
  v_branch_snapshot := left(nullif(trim(payload->>'branch_name_snapshot'), ''), 120);

  v_name_role := nullif(trim(payload->>'name_role'), '');
  if v_name_role is null or char_length(v_name_role) < 2 or char_length(v_name_role) > 160 then
    raise exception 'Revisa tu nombre y cargo.' using errcode = '22023';
  end if;

  v_email := lower(nullif(trim(payload->>'email'), ''));
  if v_email is null or v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(v_email) > 254 then
    raise exception 'Revisa tu correo.' using errcode = '22023';
  end if;

  -- Rate limit: 5 solicitudes del mismo email en 1 hora
  select count(*)
    into v_recent_count
    from public.quote_requests
   where email = v_email
     and created_at > now() - interval '1 hour';
  if v_recent_count >= 5 then
    raise exception 'No pudimos procesar tu solicitud.' using errcode = '22023';
  end if;

  -- Insercion de la solicitud (fuerza status='nueva')
  insert into public.quote_requests (
    source, modality, location_id, branch_name_snapshot,
    rut, name_role, phone, email,
    company, region, city, subject, details, status
  ) values (
    v_source,
    v_modality,
    v_location_id,
    v_branch_snapshot,
    left(nullif(trim(payload->>'rut'),    ''), 20),
    v_name_role,
    left(nullif(trim(payload->>'phone'),  ''), 40),
    v_email,
    left(nullif(trim(payload->>'company'),''), 160),
    left(nullif(trim(payload->>'region'), ''), 80),
    left(nullif(trim(payload->>'city'),   ''), 80),
    left(nullif(trim(payload->>'subject'),''), 160),
    left(nullif(trim(payload->>'details'),''), 4000),
    'nueva'
  )
  returning id into v_id;

  -- Items
  v_items := coalesce(payload->'items', '[]'::jsonb);
  if jsonb_typeof(v_items) <> 'array' then
    raise exception 'Items invalidos.' using errcode = '22023';
  end if;
  if jsonb_array_length(v_items) > 50 then
    raise exception 'Demasiados items.' using errcode = '22023';
  end if;

  for v_item in select * from jsonb_array_elements(v_items)
  loop
    insert into public.quote_request_items (
      request_id, product_id, product_name_snapshot, sort_order
    ) values (
      v_id,
      nullif(v_item->>'product_id','')::uuid,
      left(coalesce(nullif(trim(v_item->>'product_name'),''), 'Producto'), 240),
      coalesce((v_item->>'sort_order')::int, 0)
    );
  end loop;

  return v_id;
end;
$$;

revoke execute on function public.submit_quote_request(jsonb) from public;
grant  execute on function public.submit_quote_request(jsonb) to anon, authenticated;
