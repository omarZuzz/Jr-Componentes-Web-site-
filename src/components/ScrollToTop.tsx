import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Hace scroll al tope al navegar entre rutas (p.ej. de / a /arriendo).
// Respeta prefers-reduced-motion: en ese caso salta sin animacion.
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}
