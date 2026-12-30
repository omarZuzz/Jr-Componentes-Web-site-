// Cliente HTTP minimal para el backend Laravel (modo "rest").
// - Mete el token JWT (Sanctum) en Authorization.
// - Lanza Error con el mensaje del backend ante no-2xx.
// - El token vive en localStorage bajo "jr_auth_token".

const TOKEN_KEY = 'jr_auth_token';

export function getApiBase(): string {
  // Si VITE_API_BASE_URL esta vacio o sin definir, usamos same-origin
  // (el backend Laravel y el SPA viven bajo el mismo dominio en produccion).
  const base = import.meta.env.VITE_API_BASE_URL;
  if (!base) {
    if (typeof window !== 'undefined') return window.location.origin;
    return '';
  }
  return String(base).replace(/\/$/, '');
}

export function getToken(): string | null {
  try { return window.localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export function setToken(token: string | null): void {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch { /* ignore */ }
}

export type HttpOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  // Si es true, no envia Authorization aunque haya token guardado.
  anonymous?: boolean;
  // Content-Type por defecto es application/json; para uploads se pasa FormData.
  formData?: FormData;
};

export class HttpError extends Error {
  status: number;
  errors?: Record<string, string[]>;
  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

function buildUrl(path: string, query?: HttpOptions['query']): string {
  const base = getApiBase();
  const url = new URL(base + (path.startsWith('/') ? path : '/' + path));
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null || v === '') continue;
      url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

export async function http<T = unknown>(path: string, opts: HttpOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (!opts.anonymous) {
    const t = getToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }

  let body: BodyInit | undefined;
  if (opts.formData) {
    body = opts.formData;
    // No seteamos Content-Type: el navegador pone el boundary.
  } else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.body);
  }

  const res = await fetch(buildUrl(path, opts.query), {
    method: opts.method ?? 'GET',
    headers,
    body,
  });

  const ct = res.headers.get('content-type') ?? '';
  const parsed: unknown = ct.includes('application/json')
    ? await res.json().catch(() => null)
    : await res.text().catch(() => null);

  if (!res.ok) {
    const bag = (parsed && typeof parsed === 'object') ? parsed as Record<string, unknown> : {};
    const message = (bag.message as string | undefined) ?? `HTTP ${res.status}`;
    const errors = (bag.errors as Record<string, string[]> | undefined);
    throw new HttpError(res.status, message, errors);
  }

  return parsed as T;
}

// Helper: endpoints del backend devuelven {data: X} para GET/POST/PATCH.
export async function httpData<T>(path: string, opts?: HttpOptions): Promise<T> {
  const res = await http<{ data: T }>(path, opts);
  return res.data;
}
