import { useCallback, useEffect, useState } from 'react';
import { useScrolled } from '../../hooks/useScrolled';
import TopBar from './TopBar';
import MainNav from './MainNav';
import MobileMenu from './MobileMenu';

export default function Header() {
  const scrolled = useScrolled(40);
  const [menuOpen, setMenuOpen] = useState(false);

  const close = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, close]);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 transition-[background-color,box-shadow,padding] duration-[250ms] ease-out"
      style={{
        background: scrolled ? 'rgba(32,32,32,0.97)' : 'transparent',
        boxShadow: scrolled ? '0 6px 20px rgba(0,0,0,.45)' : 'none',
        paddingBottom: scrolled ? 8 : 0,
      }}
    >
      <TopBar collapsed={scrolled} />
      <MainNav menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((v) => !v)} />
      <MobileMenu open={menuOpen} onClose={close} />
    </header>
  );
}
