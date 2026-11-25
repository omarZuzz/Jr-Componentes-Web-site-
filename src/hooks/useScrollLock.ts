import { useEffect } from 'react';

// Pila compartida: el scroll del body se bloquea mientras haya al menos un
// modal abierto (VideoLightbox, QuoteDrawer, ProductView). Al bajar a 0 se
// restaura el overflow previo.
let count = 0;
let prevOverflow = '';

export function lockBodyScroll() {
  if (typeof document === 'undefined') return;
  if (count === 0) {
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  count++;
}

export function unlockBodyScroll() {
  if (typeof document === 'undefined') return;
  count = Math.max(0, count - 1);
  if (count === 0) {
    document.body.style.overflow = prevOverflow;
  }
}

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [active]);
}
