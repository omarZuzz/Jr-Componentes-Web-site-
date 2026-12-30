// Selector de adaptador de auth.
//
// La condicion usa `import.meta.env.VITE_DATA_SOURCE`, que Vite reemplaza
// por su valor literal al construir. En produccion con
// VITE_DATA_SOURCE=supabase la rama del mock queda como codigo muerto y el
// treeshaker la elimina del bundle: el chunk de mockAuth no se emite, no
// hay forma de llegar a sus credenciales demo. En dev con mock la rama de
// supabase queda muerta.
//
// Ademas, cada adaptador lanza en tiempo de ejecucion si se carga con la
// otra fuente (doble cinturon).

import type { AuthAdapter } from './types';

let _adapterPromise: Promise<AuthAdapter> | null = null;

export function getAuthAdapter(): Promise<AuthAdapter> {
  if (_adapterPromise) return _adapterPromise;
  if (import.meta.env.VITE_DATA_SOURCE === 'supabase') {
    _adapterPromise = import('./supabaseAuth').then((m) => m.default);
  } else if (import.meta.env.VITE_DATA_SOURCE === 'rest') {
    _adapterPromise = import('./restAuth').then((m) => m.default);
  } else {
    _adapterPromise = import('./mockAuth').then((m) => m.default);
  }
  return _adapterPromise;
}

export * from './types';
