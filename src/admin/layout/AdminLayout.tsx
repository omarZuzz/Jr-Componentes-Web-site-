import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';

const MOBILE_BREAKPOINT = 1024;

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false,
  );
  const location = useLocation();

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Cerrar el drawer al navegar en movil.
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  return (
    <div
      className="min-h-screen font-inter"
      style={{ background: '#161616', color: '#F5F5F5', display: 'flex' }}
    >
      {/* Sidebar: fijo en >= 1024, drawer en movil */}
      {isMobile ? (
        <>
          {drawerOpen && (
            <>
              <div
                aria-hidden="true"
                onClick={() => setDrawerOpen(false)}
                style={{
                  position: 'fixed',
                  inset: 0,
                  background: 'rgba(0,0,0,0.6)',
                  zIndex: 40,
                }}
              />
              <div
                style={{
                  position: 'fixed',
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: 260,
                  maxWidth: '86vw',
                  zIndex: 41,
                  animation: 'jrDrawerSlide .22s ease-out',
                  background: '#202020',
                }}
              >
                <Sidebar onNavigate={() => setDrawerOpen(false)} />
              </div>
            </>
          )}
        </>
      ) : (
        <div style={{ flex: '0 0 240px', position: 'sticky', top: 0, alignSelf: 'flex-start', height: '100vh' }}>
          <Sidebar />
        </div>
      )}

      <main style={{ flex: 1, minWidth: 0, boxSizing: 'border-box', padding: isMobile ? '18px 16px 32px' : '28px 36px 40px' }}>
        {isMobile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <button
              type="button"
              aria-label="Abrir menú"
              onClick={() => setDrawerOpen(true)}
              style={{
                width: 44,
                height: 44,
                border: '1px solid #2F2F2F',
                background: '#202020',
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F5F5F5" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <img src="/assets/logo.png" alt="JR Componentes" style={{ width: 70, height: 38, objectFit: 'contain' }} />
          </div>
        )}
        {children}
      </main>

      <style>{`
        @keyframes jrDrawerSlide {
          from { transform: translateX(-20px); opacity: 0; }
          to   { transform: translateX(0);     opacity: 1; }
        }
      `}</style>
    </div>
  );
}
