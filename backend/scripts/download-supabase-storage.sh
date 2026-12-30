#!/usr/bin/env bash
# Descarga TODOS los archivos de un bucket de Supabase Storage usando la REST API
# y los deja listos para copiar a storage/app/public/<bucket>/ del backend Laravel.
#
# Uso:
#   SUPABASE_URL=https://<ref>.supabase.co \
#   SUPABASE_SERVICE_ROLE=<service-role-key> \
#   ./scripts/download-supabase-storage.sh products ./out
#
# El SERVICE_ROLE key lo sacas de Supabase: Project Settings → API → service_role.
# NO lo versiones ni lo expongas al frontend; solo se usa aqui para listar objetos.

set -euo pipefail

BUCKET="${1:-}"
OUT_DIR="${2:-./supabase-storage}"

if [[ -z "$BUCKET" ]]; then
  echo "Uso: $0 <bucket> [out_dir]" >&2
  exit 1
fi

: "${SUPABASE_URL:?SUPABASE_URL no definido}"
: "${SUPABASE_SERVICE_ROLE:?SUPABASE_SERVICE_ROLE no definido}"

mkdir -p "$OUT_DIR/$BUCKET"

echo "Listando objetos de $BUCKET..."
# Lista plana del bucket (ajusta limit si tenes mas de 1000 objetos).
objects_json=$(curl -s -X POST \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE" \
  -H "apikey: $SUPABASE_SERVICE_ROLE" \
  -H "Content-Type: application/json" \
  -d '{"limit": 1000, "offset": 0, "prefix": ""}' \
  "$SUPABASE_URL/storage/v1/object/list/$BUCKET")

echo "$objects_json" | python3 -c "
import json, sys
for o in json.load(sys.stdin):
    if o.get('name'):
        print(o['name'])
" | while read -r name; do
  echo "  ↓ $name"
  curl -s -f \
    -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE" \
    "$SUPABASE_URL/storage/v1/object/$BUCKET/$name" \
    -o "$OUT_DIR/$BUCKET/$name" || echo "    ! fallo $name"
done

echo
echo "Listo. Copia el contenido a storage/app/public/$BUCKET/ del backend:"
echo "  cp -r $OUT_DIR/$BUCKET/* <ruta-backend>/storage/app/public/$BUCKET/"
