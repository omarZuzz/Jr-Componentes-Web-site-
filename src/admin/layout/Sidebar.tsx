import { NavLink, useNavigate } from 'react-router-dom';
import { NAV } from './nav';
import NavIcon from './NavIcon';
import { useAdmin } from '../auth/AdminProvider';
import { useNewRequestsBadge } from '../lib/useNewRequestsBadge';
import { DATA_SOURCE } from '../../lib/dataSource';

const RED = '#D20F32';
const PINK = '#FF6B7D';

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { session, signOut } = useAdmin();
  const navigate = useNavigate();
  const badge = useNewRequestsBadge();

  const role = session?.user.role;
  const items = NAV.filter((n) => !n.requireRole || n.requireRole === role);

  const initials = (session?.user.display_name ?? session?.user.email ?? 'JR')
    .split(/\s+/)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('') || 'JR';

  async function handleSignOut() {
    await signOut();
    navigate('/admin/login', { replace: true });
  }

  return (
    <aside
      className="flex flex-col h-full box-border"
      style={{
        width: '100%',
        background: '#202020',
        borderRight: '1px solid #2F2F2F',
        padding: '22px 14px',
        gap: 4,
      }}
    >
      <div
        className="flex items-center gap-3"
        style={{ padding: '0 8px 18px', borderBottom: '1px solid #2F2F2F', marginBottom: 12 }}
      >
        <img
          src="/assets/logo.png"
          alt="JR Componentes"
          style={{ width: 84, height: 46, objectFit: 'contain', display: 'block' }}
        />
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: '#A3A1A1',
          }}
        >
          PANEL
        </span>
      </div>

      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2"
        style={{
          minHeight: 42,
          margin: '0 4px 10px',
          border: `1px solid ${RED}`,
          borderRadius: 10,
          color: '#fff',
          fontSize: 14,
          fontWeight: 700,
        }}
      >
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
        </svg>
        Ver landing
        <span className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
          (se abre en otra pestaña)
        </span>
      </a>

      <SectionHeader>CONTENIDO</SectionHeader>
      {items.filter((n) => n.group === 'content').map((n) => (
        <Item key={n.id} item={n} onNavigate={onNavigate} />
      ))}

      {items.some((n) => n.group === 'management') && (
        <SectionHeader>GESTIÓN</SectionHeader>
      )}
      {items.filter((n) => n.group === 'management').map((n) => (
        <Item
          key={n.id}
          item={n}
          onNavigate={onNavigate}
          badge={n.id === 'solicitudes' && badge > 0 ? badge : undefined}
        />
      ))}

      <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid #2F2F2F', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {DATA_SOURCE === 'mock' && (
          <div
            role="status"
            style={{
              fontSize: 11,
              color: '#FFD230',
              background: 'rgba(255,210,48,0.08)',
              border: '1px dashed rgba(255,210,48,0.45)',
              borderRadius: 10,
              padding: '8px 10px',
              lineHeight: 1.35,
            }}
          >
            Modo demostración — datos locales
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, background: '#262626' }}>
          <span
            aria-hidden="true"
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: RED,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {initials}
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{session?.user.display_name ?? 'Usuario'}</span>
            <span style={{ fontSize: 12, color: '#A3A1A1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {session?.user.email}
            </span>
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Cerrar sesión"
            style={{ width: 36, height: 36, border: 0, borderRadius: 8, background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A3A1A1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11" />
            </svg>
          </button>
        </div>
      </div>
      <style>{`
        .jr-nav-item:hover { background: #2A2A2A !important; }
        .jr-nav-item.active {
          background: rgba(210,15,50,0.16) !important;
          box-shadow: inset 3px 0 0 ${RED};
          color: #F5F5F5;
        }
      `}</style>
    </aside>
  );

  function Item({
    item,
    badge,
    onNavigate,
  }: {
    item: (typeof NAV)[number];
    badge?: number;
    onNavigate?: () => void;
  }) {
    return (
      <NavLink
        to={item.path}
        end={item.path === '/admin'}
        onClick={onNavigate}
        className={({ isActive }) => `jr-nav-item${isActive ? ' active' : ''}`}
        style={({ isActive }) => ({
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          minHeight: 42,
          padding: '0 12px',
          border: 0,
          borderRadius: 10,
          background: 'transparent',
          color: isActive ? '#F5F5F5' : '#D6D4D4',
          fontFamily: 'Inter, sans-serif',
          fontSize: 14,
          fontWeight: isActive ? 700 : 500,
          textAlign: 'left',
          textDecoration: 'none',
          position: 'relative',
        })}
      >
        {({ isActive }) => (
          <>
            <NavIcon name={item.icon} color={isActive ? PINK : '#A3A1A1'} />
            <span style={{ flex: 1 }}>{item.label}</span>
            {badge !== undefined && (
              <span
                aria-label={`${badge} solicitudes nuevas`}
                style={{
                  minWidth: 22,
                  height: 22,
                  padding: '0 6px',
                  boxSizing: 'border-box',
                  borderRadius: 999,
                  background: RED,
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {badge}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  }
}

function SectionHeader({ children }: { children: string }) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.08em',
        color: '#8F8D8D',
        padding: '16px 10px 4px',
      }}
    >
      {children}
    </div>
  );
}
