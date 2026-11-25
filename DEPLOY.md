# JR Componentes — despliegue en cPanel + Supabase

Guía paso a paso para publicar la landing + panel en un hosting cPanel.
Supabase se encarga de la base de datos, auth y storage; el servidor solo
sirve archivos estáticos.

---

## 1. Requisitos

- **Node 18+** en tu máquina (solo para construir; cPanel no necesita Node).
- Acceso a **cPanel** con el dominio apuntando al hosting.
- Un proyecto **Supabase** ya aplicado con las migraciones de `supabase/migrations/` y el `supabase/seed.sql` (ver [`supabase/APLICAR.md`](supabase/APLICAR.md)).
- Credenciales del proyecto Supabase a mano: `Project URL` y `anon public` key (**nunca** uses la `service_role`).

---

## 2. Variables de entorno

Copia `.env.example` a `.env` en la raíz del repo y completa:

```ini
VITE_DATA_SOURCE=supabase
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi…
```

> El guard del build (`vite.config.ts`) **falla** si `VITE_DATA_SOURCE=supabase` y falta alguna de las dos claves. Es intencional: evita publicar un bundle roto.

Para probar antes de conectar Supabase, deja `VITE_DATA_SOURCE=mock`.

---

## 3. Construir el bundle

```bash
npm install
npm run build
```

Resultado en `dist/`:

```
dist/
├── index.html
├── .htaccess                      ← lo generamos en el paso 4
└── assets/
    ├── index-<hash>.js            (landing ~96 KB gzip)
    ├── AdminApp-<hash>.js         (panel ~100 KB gzip, lazy)
    ├── index-<hash>.css
    └── (fuentes, imágenes, etc.)
```

- El chunk **`mockAuth-*.js`** solo aparece cuando `VITE_DATA_SOURCE=mock`. En producción con `supabase` Vite lo elimina del bundle por tree-shaking.

---

## 4. .htaccess (ya viene en `public/.htaccess`)

El archivo se copia automáticamente a `dist/` al construir. Hace tres cosas:

1. **SPA fallback**: cualquier ruta que no sea un archivo real va a `index.html` (así funcionan `/equipos/:slug` y `/admin/*`).
2. **gzip + caché larga** para `/assets/*` (los nombres llevan hash, nunca colisionan).
3. **Sin caché** para `index.html` (al redeployar se ve el cambio al recargar).
4. Headers básicos de seguridad (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

Si tu hosting no permite `mod_rewrite`, pide al soporte que lo active (es estándar en cPanel con Apache).

---

## 5. Subir `dist/` a cPanel

1. Entra al **File Manager** del cPanel y abre `public_html/`.
2. Si hay restos del sitio anterior, muévelos a una carpeta `backup-YYYY-MM-DD/` antes.
3. Sube **todo el contenido** de `dist/` (no la carpeta — su interior) a `public_html/`. El `.htaccess` debe quedar visible (en el File Manager, Settings → marca "Show Hidden Files").
4. Verifica permisos: archivos `644`, carpetas `755`.

Alternativa por FTP: usa FileZilla con las credenciales de cPanel, en modo *passive*.

---

## 6. Alta del primer admin (una sola vez por proyecto)

Si aún no lo hiciste al aplicar las migraciones:

1. Supabase → **Authentication → Users → Add user**: crea el usuario con correo + contraseña temporal + marca "Auto confirm email".
2. SQL Editor:

   ```sql
   insert into public.admins (user_id, role, display_name)
   select id, 'admin', 'Nombre Apellido'
   from auth.users
   where email = 'admin@jrcomponentes.cl';
   ```

3. Comparte la contraseña con el usuario y pídele que la cambie entrando al panel (el flujo de reset por correo se activa en una fase posterior).

A partir de ahí, nuevos usuarios se gestionan desde `jrcomponentes.cl/admin/usuarios`.

---

## 7. Dominio y HTTPS

- En cPanel → **Domains** apunta el dominio a `public_html/`.
- Activa **AutoSSL** (Let's Encrypt) o instala el certificado del proveedor.
- **Añade el dominio** a las URLs permitidas de Supabase: Dashboard → Settings → **API** → `Site URL` = `https://jrcomponentes.cl`, y a `Additional Redirect URLs` si usarás magic-link o reset por correo.

---

## 8. Checklist de verificación

- [ ] `https://jrcomponentes.cl/` carga la landing con los datos de Supabase.
- [ ] `https://jrcomponentes.cl/equipos/brad-xtreme-1500` abre el ProductView directo.
- [ ] `https://jrcomponentes.cl/admin/login` pide credenciales.
- [ ] Login como admin abre el Resumen y muestra el aviso **sin** "Modo demostración".
- [ ] El badge de "Solicitudes" aparece en tiempo real al enviar una cotización desde la landing (prueba desde incógnito o otro dispositivo).
- [ ] Un `curl -I https://jrcomponentes.cl/assets/index-*.js` devuelve `Cache-Control: public, max-age=31536000, immutable`.
- [ ] Un `curl -I https://jrcomponentes.cl/index.html` devuelve `Cache-Control: no-cache, must-revalidate`.

---

## 9. Re-deploys

Cada vez que haya cambios:

```bash
git pull
npm install
npm run build
# → subir dist/ reemplazando lo anterior
```

Si solo cambió contenido editable (catálogo, aliados, textos, etc.) **no hace falta rebuild**: los edita desde el panel y la landing los refleja al recargar (TanStack Query tiene `staleTime = 5 min`).

---

## 10. Pendientes para la Fase 2 “en serio” (post-conexión)

- **Edge Function `invite_admin`**: usa la service role para crear usuarios en `auth.users` y la fila en `admins`. El panel ya la llama (ver [`src/lib/api/admins.ts`](src/lib/api/admins.ts)).
- **Edge Function de Turnstile**: valida el token antes de llamar a `submit_quote_request` (hoy la RPC lleva un `// TODO`).
- **Email transaccional** por solicitud nueva: Edge Function + Resend/Postmark que le avisa al correo de `site_settings.requests_email`.
- **Backups**: Supabase hace backup diario automático en el plan Pro; en el plan free conviene exportar el schema una vez a la semana con `pg_dump` o Supabase CLI.
