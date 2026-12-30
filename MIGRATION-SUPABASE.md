# Migrar el contenido desde Supabase a este backend

Dos piezas que migrar: **tablas relacionales** y **archivos del Storage**. Los
usuarios del panel (admins) **no** se migran — hay que recrearlos aquí, porque
los `password_hash` de GoTrue no son compatibles con el `Hash::make` de Laravel.

Orden recomendado:

1. Levantar el backend Laravel (local o Hostinger) con la BD MySQL vacía y las
   migraciones ya aplicadas (`php artisan migrate`).
2. Copiar las tablas con `php artisan supabase:import`.
3. Descargar los archivos del Storage y copiarlos a `storage/app/public/`.
4. Crear el admin inicial con el seeder (o invitar manualmente desde el panel
   si ya hay otro admin).

---

## 1. Tablas relacionales — comando `supabase:import`

Toma el DSN de PostgreSQL en **Supabase → Project Settings → Database →
Connection string (URI)**. Tiene la forma:

```
postgresql://postgres:TU_PASSWORD@db.<ref>.supabase.co:5432/postgres
```

Prueba primero en modo sólo-lectura con `--only` para una tabla chica:

```bash
docker compose exec php php artisan supabase:import \
  --pg-url="postgresql://postgres:XXXX@db.eiubbnrlbhjuznmugdwh.supabase.co:5432/postgres" \
  --only=brands
```

Si todo bien, corré el import completo (vacia primero las tablas MySQL):

```bash
docker compose exec php php artisan supabase:import \
  --pg-url="postgresql://postgres:XXXX@db.eiubbnrlbhjuznmugdwh.supabase.co:5432/postgres" \
  --truncate
```

Opciones útiles:

- `--only=products,product_photos` — solo esas tablas (en orden FK).
- `--skip-quotes` — ignora `quote_requests` y `quote_request_items`
  (útil si querés empezar con bandeja limpia).
- `--chunk=1000` — lote de inserts.

Qué copia, en orden FK:

```
product_categories → brands → products → product_photos →
case_categories → cases → allies → videos → locations →
hero_slides → site_settings → quote_requests → quote_request_items
```

UUIDs, timestamps, columnas JSON y booleanos se preservan tal cual (el
comando normaliza bool de pg → 0/1 de MySQL).

### En Hostinger

Si el servidor de Hostinger no puede salir a Supabase (firewall), corré el
comando **desde tu máquina local** apuntando a la MySQL de Hostinger:

```bash
DB_HOST=sql.hostinger.com \
DB_DATABASE=u###_jr_prod \
DB_USERNAME=u###_jr \
DB_PASSWORD=XXXX \
php artisan supabase:import --pg-url="postgresql://..." --truncate
```

(Hostinger expone MySQL remoto si lo habilitás desde hPanel → MySQL Remote.)

---

## 2. Archivos del Storage

Buckets originales en Supabase: `products`, `brands`, `allies`, `videos`, `site`.

Script helper (requiere `curl` y `python3`):

```bash
export SUPABASE_URL="https://eiubbnrlbhjuznmugdwh.supabase.co"
export SUPABASE_SERVICE_ROLE="eyJhbGciOi..."   # service_role de Project Settings → API

for b in products brands allies videos site; do
  ./scripts/download-supabase-storage.sh "$b" ./out
done
```

Deja una carpeta `./out/<bucket>/<archivos>` lista para copiar:

```bash
# Local (Docker):
cp -r ./out/*/* ./storage/app/public/

# Hostinger:
scp -r ./out/* user@hostinger:~/public_html/api/storage/app/public/
```

Después, en el servidor Laravel:

```bash
php artisan storage:link   # si no existe el symlink
```

Los `path` en BD ya son `products/<uuid>.webp` y apuntan a este storage via
`storage/<path>` (handled por `MEDIA_PUBLIC_URL` o default `APP_URL/storage`).

---

## 3. Admins

Opción simple: usá el `DemoSeeder` adaptado con el email real y una
contraseña inicial, y luego desde el panel el admin invita al resto:

```bash
php artisan db:seed --class=DemoSeeder --force
```

El seeder crea el admin solo si `admins` está vacía.

---

## 4. Checklist post-migración

- [ ] `SELECT COUNT(*) FROM products;` coincide con Supabase
- [ ] Abrir `/api/products` y ver que las fotos resuelven (`url` 200)
- [ ] Revisar la landing con `VITE_DATA_SOURCE=rest`
- [ ] Reorganizar un producto en el panel y confirmar que persiste
- [ ] Borrar el `.env` con credenciales de Supabase si lo dejaste
