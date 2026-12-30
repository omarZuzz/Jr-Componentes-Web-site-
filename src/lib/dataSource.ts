// Fuente de datos explicita; nunca se deduce de la presencia del .env.

export type DataSource = 'mock' | 'supabase' | 'rest';

function readSource(): DataSource {
  const raw = import.meta.env.VITE_DATA_SOURCE;
  if (raw === 'supabase') return 'supabase';
  if (raw === 'rest') return 'rest';
  return 'mock';
}

export const DATA_SOURCE: DataSource = readSource();

export const MOCK_FAIL: boolean =
  import.meta.env.DEV && String(import.meta.env.VITE_MOCK_FAIL) === 'true';

// Un unico banner en consola para que el dev sepa que fuente esta activa.
if (import.meta.env.DEV && typeof window !== 'undefined') {
  // eslint-disable-next-line no-console
  console.info(
    `%c[jr] Fuente de datos: ${DATA_SOURCE}${MOCK_FAIL ? ' (forzando errores)' : ''}`,
    'color:#D20F32;font-weight:bold',
  );
}
