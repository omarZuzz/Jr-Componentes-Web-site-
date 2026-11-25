// Slug para productos: minusculas, sin acentos, espacios -> "-", corto.
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

/** Devuelve un slug unico contra una lista de slugs existentes (excluyendo el id dado). */
export function uniqueSlug(desired: string, taken: Set<string>): string {
  let base = slugify(desired) || 'equipo';
  let s = base;
  let n = 2;
  while (taken.has(s)) s = `${base}-${n++}`;
  return s;
}
