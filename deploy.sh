#!/usr/bin/env bash
# Script a correr por SSH en Hostinger despues de cada git pull.
# Hostinger Git integration hace el pull pero NO corre composer ni nada.
#
# Monorepo: frontend en raiz (ya compilado en backend/public/app por
# `npm run build:deploy` en local antes del push), Laravel en backend/.
#
# Uso (dentro del SSH de Hostinger):
#   cd ~/domains/TU-SUBDOMINIO.hostingersite.com/public_html
#   bash deploy.sh

set -euo pipefail

cd "$(dirname "$0")/backend"

echo "▸ Instalando dependencias PHP..."
composer install --no-dev --optimize-autoloader --no-interaction

echo "▸ Enlazando storage publico..."
if [ ! -L public/storage ]; then
  php artisan storage:link
fi

echo "▸ Ejecutando migraciones (seguro, --force)..."
php artisan migrate --force

echo "▸ Reconstruyendo caches..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo "▸ Limpiando caches viejos (por si quedaron de otra version)..."
php artisan optimize:clear
php artisan config:cache
php artisan route:cache

echo "▸ Permisos de escritura..."
chmod -R 775 storage bootstrap/cache

echo "✔ Deploy terminado."
echo
echo "Si es la primera vez, recorda:"
echo "  - Haber subido backend/.env con credenciales reales"
echo "  - php artisan key:generate  (si APP_KEY esta vacio)"
echo "  - Importar el dump MySQL via phpMyAdmin"
echo "  - Subir storage/app/public/ por SFTP (imagenes migradas)"
