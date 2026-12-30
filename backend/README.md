# JR Componentes — Backend (Laravel 12)

Backend REST para reemplazar Supabase en el sitio de JR Componentes.
Stack: **PHP 8.3 · Laravel 12 · MySQL 8 · Sanctum (JWT) · Intervention Image**.

## Quickstart (Docker)

```bash
docker compose build
docker compose up -d
docker compose exec php composer install
docker compose exec php php artisan key:generate
docker compose exec php php artisan migrate --seed
docker compose exec php php artisan storage:link
```

- API: <http://localhost:8080/api>
- MySQL: `localhost:3307` (user `jr_app` / pass `jr_app_dev_pass`)
- Admin de prueba: `admin@jrcomponentes.cl` / `admin1234`

## Tests

```bash
docker compose exec mysql mysql -uroot -proot_dev_pass -e "CREATE DATABASE IF NOT EXISTS jr_test; GRANT ALL ON jr_test.* TO 'jr_app'@'%'; FLUSH PRIVILEGES;"
docker compose exec php php artisan test
```

Suite actual: **36 tests · 97 assertions**.

## Endpoints

Ver [routes/api.php](routes/api.php). Resumen:

**Público:**
- `GET /api/health`
- `GET /api/products` · `GET /api/products/{slug}`
- `GET /api/brands` · `GET /api/categories`
- `GET /api/allies` · `GET /api/cases` · `GET /api/case-categories`
- `GET /api/videos` · `GET /api/locations` · `GET /api/hero-slides`
- `GET /api/settings`
- `POST /api/quotes` (honeypot + rate limit: 5/email/hora)
- `POST /api/auth/login`

**Autenticado (Sanctum):**
- `GET /api/auth/me` · `POST /api/auth/logout`
- Staff: CRUD sin DELETE sobre todos los recursos, uploads, stats
- Admin: DELETE y gestión de administradores

## Despliegue

Ver [DEPLOY-HOSTINGER.md](DEPLOY-HOSTINGER.md).

## Estructura

```
app/
  Http/
    Controllers/Api/     Controladores REST
    Middleware/          ForceJson, EnsureStaff
  Models/                Admin, Product, Brand, ...
database/
  migrations/            Esquema MySQL (traducción desde el Postgres de Supabase)
  seeders/               Admin inicial + datos demo
routes/
  api.php                Todas las rutas /api/*
tests/
  Feature/               Tests de integración HTTP
docker/                  Dockerfiles PHP + Nginx
docker-compose.yml
```

## Integración con el frontend

El frontend `Jr-Componentes-Web-site-` debe:
1. Instalar nada nuevo (puede seguir usando `fetch`).
2. Reemplazar `src/lib/supabase.ts` por un cliente REST que apunte a `VITE_API_BASE_URL`.
3. Reescribir las ramas `supabase` de `src/lib/api/*.ts` para hablar con estos endpoints.
4. Guardar el token JWT en `localStorage` o cookie HttpOnly y mandarlo como `Authorization: Bearer <token>`.
