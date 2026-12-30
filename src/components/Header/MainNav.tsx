import { NavLink } from 'react-router-dom';
import { useQuote } from '../../quote/QuoteContext';

type Props = {
  menuOpen: boolean;
  onToggleMenu: () => void;
};

// Enlaces del menu principal. Solo "ARRIENDO DE EQUIPOS" tiene ruta real
// (/arriendo); el resto queda inerte hasta que se construya cada vista.
type NavEntry = { label: string; to?: string };
const LINKS: NavEntry[] = [
  { label: 'ARRIENDO DE EQUIPOS', to: '/arriendo' },
  { label: 'COMPRA DE EQUIPOS', to: '/compra' },
  // TODO: reactivar "SERVICIO TÉCNICO" cuando exista la página.
  { label: 'RESPALDO' },
  { label: 'EMPRESA' },
  { label: 'NOVEDADES' },
];

export default function MainNav({ menuOpen, onToggleMenu }: Props) {
  const { openQuote } = useQuote();
  return (
    <nav
      aria-label="Principal"
      className="mx-auto max-w-container px-4 pt-u-[10] flex items-center justify-between gap-4"
    >
      <NavLink to="/" aria-label="JR Componentes, inicio" className="block flex-none">
        <img
          src="/assets/logo.png"
          alt="JR Componentes"
          width={140}
          height={77}
          className="w-umin-[96/140] h-umin-[53/77] object-contain block"
        />
      </NavLink>

      <div className="flex items-center gap-x-u-[8] font-inter font-semibold text-umin-[14/17] tracking-[0.02em] whitespace-nowrap max-[1100px]:hidden">
        {LINKS.map((l) =>
          l.to ? (
            <NavLink
              key={l.label}
              to={l.to}
              end
              className={({ isActive }) =>
                `pt-2.5 pb-2 px-u-[10] border-b-2 ${
                  isActive
                    ? 'border-jr-red'
                    : 'border-transparent hover:border-jr-red/60'
                }`
              }
            >
              {l.label}
            </NavLink>
          ) : (
            <a
              key={l.label}
              href="#"
              className="pt-2.5 pb-2 px-u-[10] border-b-2 border-transparent hover:border-jr-red/60"
            >
              {l.label}
            </a>
          ),
        )}
      </div>

      <div className="flex items-center gap-x-umin-[12/16]">
        <button
          type="button"
          aria-label="Buscar"
          className="w-11 h-11 flex items-center justify-center bg-transparent border-0 cursor-pointer"
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round">
            <circle cx="10.5" cy="10.5" r="6.5"></circle>
            <path d="M20 20l-4.8-4.8"></path>
          </svg>
        </button>
        <button
          type="button"
          onClick={() => openQuote()}
          className="bg-jr-red text-white font-antonio font-bold text-umin-[15/18] tracking-[0.03em] py-u-[10] px-u-[17] rounded-full whitespace-nowrap max-[1100px]:hidden border-0 cursor-pointer"
        >
          COTIZACIÓN RÁPIDA
        </button>
        <button
          type="button"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          aria-controls="jr-mobile-menu"
          onClick={onToggleMenu}
          className="w-11 h-11 hidden max-[1100px]:flex items-center justify-center bg-transparent border border-jr-border rounded-lg cursor-pointer"
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round">
            {menuOpen ? (
              <path d="M6 6l12 12M6 18L18 6" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>
    </nav>
  );
}
