import { useQuote } from '../../quote/QuoteContext';

type Props = {
  menuOpen: boolean;
  onToggleMenu: () => void;
};

const LINKS = [
  { label: 'ARRIENDO DE EQUIPOS', active: true },
  { label: 'STOCK DISPONIBLE', active: false },
  { label: 'SERVICIO TÉCNICO', active: false },
  { label: 'RESPALDO', active: false },
  { label: 'EMPRESA', active: false },
  { label: 'NOVEDADES', active: false },
];

export default function MainNav({ menuOpen, onToggleMenu }: Props) {
  const { openQuote } = useQuote();
  return (
    <nav
      aria-label="Principal"
      className="mx-auto max-w-container px-4 pt-u-[10] flex items-center justify-between gap-4"
    >
      <a href="#" aria-label="JR Componentes, inicio" className="block flex-none">
        <img
          src="/assets/logo.png"
          alt="JR Componentes"
          width={140}
          height={77}
          className="w-umin-[96/140] h-umin-[53/77] object-contain block"
        />
      </a>

      <div className="flex items-center gap-x-u-[8] font-inter font-semibold text-umin-[14/17] tracking-[0.02em] whitespace-nowrap max-[1100px]:hidden">
        {LINKS.map((l) => (
          <a
            key={l.label}
            href="#"
            aria-current={l.active ? 'page' : undefined}
            className={`pt-2.5 pb-2 px-u-[10] border-b-2 ${
              l.active ? 'border-jr-red' : 'border-transparent hover:border-jr-red/60'
            }`}
          >
            {l.label}
          </a>
        ))}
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
