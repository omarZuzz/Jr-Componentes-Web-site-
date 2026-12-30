# Deploy a Hostinger (Scale Plan + Git integration)

Arquitectura: **un solo sitio en Hostinger** sirviendo Laravel (API + storage)
y el SPA de React compilado, bajo el mismo dominio → no hay CORS que
configurar. Hostinger pullea el repo backend automáticamente por Git; el
frontend se compila local y sus archivos se commitean a
`jr-backend/public/app/`.

```
Hostinger site (subdominio temporal .hostingersite.com)
└── public_html/                ← Git pullea aca el repo jr-backend
    ├── .htaccess               ← reescribe todo a public/
    ├── public/                 ← document root efectivo
    │   ├── index.php           ← Laravel
    │   ├── app/                ← SPA compilado (index.html + assets)
    │   └── storage → ../storage/app/public  (symlink)
    ├── app/, config/, routes/, ...
    ├── storage/app/public/     ← imagenes migradas (products, brands, ...)
    └── vendor/                 ← lo instala composer en el SSH, no viene del git
```

---

## 1. Preparar Hostinger (una sola vez, en hPanel)

### 1.1 Crear el sitio

- **Websites → Add website**
- Elige el subdominio temporal (algo tipo `jr-xxxxxx.hostingersite.com`).
- PHP version: **8.3**.

### 1.2 Crear la base de datos

- **Hosting → Databases → MySQL databases**
- Crea `jr_prod` (Hostinger le pone prefijo `u000000000_`).
- Crea el usuario y anótalo con su password. **Host: localhost**.

### 1.3 Habilitar SSH

- **Advanced → SSH access** → Enable
- Anota IP, puerto y user (algo tipo `u000000000@145.14.XX.XX:65002`).

### 1.4 Conectar el repo por Git

- **Advanced → Git**
- **Create new repository**:
  - Repository: la URL SSH de GitHub/GitLab del repo backend (`git@github.com:tuusuario/jr-backend.git`)
  - Branch: `main`
  - Install path: `public_html` (deja la raíz)
- Hostinger te da una **deploy key pública**. Cópiala y agrégala a GitHub:
  **Repo → Settings → Deploy keys → Add deploy key** (read-only basta).
- Volvé a hPanel y haz **Deploy** → debería clonarse.
- Marcá la opción **Automatic deployment** para que cada `git push origin main`
  dispare el pull.

---

## 2. Primera subida (SSH, una sola vez)

Conectate por SSH y ejecuta:

```bash
ssh -p 65002 u000000000@145.14.XX.XX
cd ~/domains/TU-SUBDOMINIO.hostingersite.com/public_html
```

### 2.1 Crear `.env` de producción

Como `.env` está en `.gitignore`, no viene del repo. Créalo copiando el
template y rellenando credenciales:

```bash
cp .env.production.example .env
nano .env   # pone APP_URL, DB_*, MAIL_*
```

Datos clave:
- `APP_URL=https://TU-SUBDOMINIO.hostingersite.com`
- `DB_DATABASE=u000000000_jr_prod`
- `DB_USERNAME=u000000000_jr`
- `DB_PASSWORD=...`
- `SANCTUM_STATEFUL_DOMAINS=TU-SUBDOMINIO.hostingersite.com`

### 2.2 Instalar composer y generar APP_KEY

Hostinger ya trae composer:

```bash
php artisan key:generate
bash deploy.sh
```

El script:
- corre `composer install --no-dev --optimize-autoloader`
- crea el symlink `public/storage`
- aplica migraciones
- reconstruye caches de config/rutas/vistas

### 2.3 Subir las imágenes migradas

Las fotos que quedaron en `storage/app/public/` NO están en Git. Súbelas por
SFTP (FileZilla, puerto SSH que anotaste):

- Local: `jr-backend/storage/app/public/`
- Remoto: `~/domains/TU-SUBDOMINIO.hostingersite.com/public_html/storage/app/public/`

Alternativa por SSH desde tu máquina:

```bash
rsync -avz -e "ssh -p 65002" \
  storage/app/public/ \
  u000000000@145.14.XX.XX:~/domains/TU-SUBDOMINIO.hostingersite.com/public_html/storage/app/public/
```

### 2.4 Cargar la data de MySQL

Exporta la MySQL local y la importás por phpMyAdmin:

```bash
# En tu maquina (docker local)
docker compose exec mysql mysqldump -ujr_app -pjr_app_dev_pass jr_componentes > jr_dump.sql
```

Luego en hPanel **MySQL databases → phpMyAdmin → Import** → sube `jr_dump.sql`.

### 2.5 Crear admin inicial

```bash
php artisan db:seed --class=DemoSeeder --force
```

Entra con `admin@jr.local / demo1234` y cambia la contraseña desde el panel.

---

## 3. Deploy del frontend (cada vez que cambia)

En tu máquina local, dentro del repo del frontend:

```bash
cd Jr-Componentes-Web-site-
npm run build:deploy   # compila y escribe en ../jr-backend/public/app/
```

Luego, en el repo backend:

```bash
cd ../jr-backend
git add public/app
git commit -m "build frontend $(date +%F)"
git push origin main
```

Hostinger Git auto-pullea. Si cambiaste dependencias PHP, SSH y corre
`bash deploy.sh` de nuevo.

---

## 4. Deploy del backend (cambios de código)

```bash
cd jr-backend
git add -A
git commit -m "fix: ..."
git push origin main
```

Hostinger pulla. Si el cambio toca `composer.json`, `routes/`, `config/` o
migraciones, SSH y `bash deploy.sh`.

Si solo tocaste controllers/vistas (sin deps nuevas ni migraciones), con
reconstruir caches basta:

```bash
ssh ... "cd ~/.../public_html && php artisan optimize:clear && php artisan config:cache && php artisan route:cache"
```

---

## 5. Checklist post-deploy

Abrir `https://TU-SUBDOMINIO.hostingersite.com` y verificar:

- [ ] La landing carga con los seeds reales (marcas, aliados, cases).
- [ ] Una imagen cualquiera: `curl -I https://.../storage/products/<uuid>.webp` → 200.
- [ ] `/api/health` devuelve `{ok:true}`.
- [ ] `/admin/login` entra con el admin seed.
- [ ] Panel: `/admin/catalogo` muestra los 10 productos.
- [ ] Panel: podés crear una foto nueva (sube real al storage).
- [ ] Logs de errores: `~/.../public_html/storage/logs/laravel.log` vacío o
      sin 500.

---

## 6. Dominio real (cuando lo tengas)

- **hPanel → Domains → Add domain** → `jrcomponentes.cl`
- **Reasignar** el sitio existente al nuevo dominio (en vez de crear uno nuevo).
- Actualizar `.env`:
  ```
  APP_URL=https://jrcomponentes.cl
  SANCTUM_STATEFUL_DOMAINS=jrcomponentes.cl,www.jrcomponentes.cl
  ```
- `bash deploy.sh` para re-cachear config.
- Activar **Free SSL** en hPanel (Let's Encrypt).

---

## 7. Troubleshooting rápido

| Síntoma | Probable causa | Fix |
|---|---|---|
| 500 en `/` | `.env` sin `APP_KEY` | `php artisan key:generate` |
| 404 en todas las rutas | `.htaccess` no se aplicó | Verificá que esté en la raíz de `public_html` y `AllowOverride All` esté activo (ya lo está en Hostinger) |
| Imágenes 404 | Falta symlink | `php artisan storage:link` |
| "Target class [App\...] does not exist" | Cache viejo | `php artisan optimize:clear && bash deploy.sh` |
| Error de permisos | `storage/` sin write | `chmod -R 775 storage bootstrap/cache` |
| CSS/JS 404 | `public/app/` vacío | Correr `npm run build:deploy` local y pushear |
