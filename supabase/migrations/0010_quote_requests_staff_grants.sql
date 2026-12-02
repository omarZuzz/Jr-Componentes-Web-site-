-- Falta GRANT de SELECT/UPDATE/DELETE a authenticated sobre quote_requests
-- y quote_request_items. Las RLS ya restringen a staff/admin, pero PostgREST
-- exige el permiso a nivel de tabla antes de evaluar la policy.

grant select, update, delete on
  public.quote_requests,
  public.quote_request_items
to authenticated;
