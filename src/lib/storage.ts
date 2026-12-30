// Resuelve rutas de imagen/archivo a URL publica.
// - Si el path ya es URL absoluta (http/https/data), lo devuelve igual.
// - Si empieza con "/", se asume servido por el host local (public/*).
// - Si es relativo (p.ej. "allies/rad/logo.png"), se prefija con la URL
//   publica de Supabase Storage. El primer segmento del path debe ser el
//   nombre del bucket (allies, products, brands, videos, site).

export function storageUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (/^(https?:|data:)/.test(path)) return path;
  if (path.startsWith('/')) return path;

  const mediaBase = import.meta.env.VITE_MEDIA_BASE_URL;
  if (mediaBase) {
    return `${String(mediaBase).replace(/\/$/, '')}/${path}`;
  }

  // Fallback modo supabase (legacy).
  const supa = import.meta.env.VITE_SUPABASE_URL;
  if (supa) {
    return `${String(supa).replace(/\/$/, '')}/storage/v1/object/public/${path}`;
  }

  return path;
}
