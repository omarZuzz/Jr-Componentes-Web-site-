# Fase 1 — aplicar migraciones y seed

Todos los pasos se hacen desde el **dashboard de Supabase** (no requiere CLI).

## 1. Crea el proyecto

1. [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Guarda la contraseña de la base de datos en un lugar seguro.
3. En **Settings → API** copia:
   - `Project URL`   → `VITE_SUPABASE_URL`
   - `anon public`   → `VITE_SUPABASE_ANON_KEY`
   - **NO uses** la `service_role`: nunca va al frontend.

## 2. Aplica las migraciones (SQL Editor)

Entra a **SQL Editor** y pega cada archivo en una consulta nueva, en este
orden. Ejecuta `Run` entre cada uno y revisa que diga “Success. No rows
returned.”

1. `supabase/migrations/0001_schema.sql`
2. `supabase/migrations/0002_rls.sql`
3. `supabase/migrations/0003_storage.sql`
4. `supabase/migrations/0004_rpc_submit_quote.sql`
5. `supabase/migrations/0005_stats.sql`

## 3. Carga el seed

Pega `supabase/seed.sql` en una consulta nueva y ejecútalo. Es idempotente
(`on conflict do update`): puedes correrlo de nuevo cuando ajustemos datos.

## 4. Crea el primer admin

1. **Authentication → Users → Add user → Create new user**
   - email del admin
   - contraseña temporal
   - marca **Auto confirm email**
2. En **SQL Editor** corre, reemplazando el correo:

   ```sql
   insert into public.admins (user_id, role, display_name)
   select id, 'admin', 'Nombre Apellido'
   from auth.users
   where email = 'admin@jrcomponentes.cl';
   ```

3. Comparte la contraseña temporal con el usuario y pídele que la cambie en
   el primer login (haremos un flujo de reset en el panel en la Fase 3).

## 5. Verifica

En **Table Editor** deberías ver:

- `product_categories` (3), `brands` (5), `products` (8), `product_photos` (1)
- `allies` (4), `case_categories` (3), `cases` (7)
- `videos` (3, `published=false` hasta subir los .mp4)
- `locations` (3), `hero_slides` (1), `site_settings` (1), `admins` (1)

En **Database → Replication** confirma que `quote_requests` aparece en la
publicación `supabase_realtime` (lo activa 0001).

## 6. Buckets de Storage

Los 5 buckets (`products`, `brands`, `allies`, `videos`, `site`) se crean con
0003. Entra a **Storage** y verifica que estén y sean públicos de lectura.
Las políticas de escritura ya quedan en su lugar: solo `admin`/`editor`
pueden subir.

## 7. Siguientes pasos

- Compartir conmigo la `VITE_SUPABASE_URL` y la `anon key` (no la service
  role) para la Fase 2.
- Generar tipos: `npx supabase gen types typescript --project-id <ref> > src/types/database.ts`
  (si no quieres instalar la CLI, lo hago yo con el token temporal cuando
  arranquemos la Fase 2).
