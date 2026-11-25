// Coleccion mock persistida en localStorage. La semilla se vuelca una sola
// vez por clave; a partir de ahi todas las escrituras quedan en el navegador.

type Row = { id: string; sort_order?: number; published?: boolean };

function readRaw<T>(key: string): T[] | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : null;
  } catch {
    return null;
  }
}

function writeRaw<T>(key: string, rows: T[]) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(rows));
  } catch {
    // cuota llena o storage deshabilitado: el panel se degrada, no rompe
  }
}

function uuid(): string {
  // UUID v4 ligero, suficiente para el mock
  const g = globalThis as { crypto?: { randomUUID?: () => string } };
  if (g.crypto?.randomUUID) return g.crypto.randomUUID();
  const r = () => Math.floor(Math.random() * 1e9).toString(16);
  return `${r()}-${r()}-${r()}-${r()}`;
}

export function makeMockCollection<T extends Row>(
  storageKey: string,
  seed: () => T[],
) {
  function load(): T[] {
    const existing = readRaw<T>(storageKey);
    if (existing) return existing;
    const seeded = seed();
    writeRaw(storageKey, seeded);
    return seeded;
  }
  function save(rows: T[]) {
    writeRaw(storageKey, rows);
  }

  return {
    list(): T[] {
      return load();
    },
    getById(id: string): T | null {
      return load().find((r) => r.id === id) ?? null;
    },
    create(row: Omit<T, 'id'> & { id?: string }): T {
      const rows = load();
      const created = { ...(row as object), id: row.id ?? uuid() } as T;
      rows.push(created);
      save(rows);
      return created;
    },
    update(id: string, patch: Partial<T>): T | null {
      const rows = load();
      const i = rows.findIndex((r) => r.id === id);
      if (i < 0) return null;
      rows[i] = { ...rows[i], ...patch };
      save(rows);
      return rows[i];
    },
    remove(id: string): boolean {
      const rows = load();
      const next = rows.filter((r) => r.id !== id);
      if (next.length === rows.length) return false;
      save(next);
      return true;
    },
    reorder(orderedIds: string[]): void {
      const rows = load();
      const index = new Map(orderedIds.map((id, i) => [id, i]));
      for (const r of rows) {
        const i = index.get(r.id);
        if (i !== undefined) r.sort_order = i * 10;
      }
      rows.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      save(rows);
    },
    setPublished(id: string, published: boolean): T | null {
      return this.update(id, { published } as Partial<T>);
    },
    replaceAll(rows: T[]): void {
      save(rows);
    },
  };
}

export const MOCK_KEYS = {
  products: 'jr-mock-products',
  product_photos: 'jr-mock-product-photos',
  product_categories: 'jr-mock-product-categories',
  brands: 'jr-mock-brands',
  allies: 'jr-mock-allies',
  case_categories: 'jr-mock-case-categories',
  cases: 'jr-mock-cases',
  videos: 'jr-mock-videos',
  locations: 'jr-mock-locations',
  hero_slides: 'jr-mock-hero-slides',
  site_settings: 'jr-mock-site-settings',
  quote_requests: 'jr-mock-requests',
  quote_request_items: 'jr-mock-request-items',
} as const;
