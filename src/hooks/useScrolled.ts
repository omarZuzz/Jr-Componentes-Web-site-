import { useEffect, useState } from 'react';

/** True when `window.scrollY > threshold`. Uses a passive listener and only
 *  updates state when the boolean flips, so it does not cause renders on
 *  every scroll frame. */
export function useScrolled(threshold = 40): boolean {
  const [scrolled, setScrolled] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.scrollY > threshold : false
  );

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > threshold;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return scrolled;
}
