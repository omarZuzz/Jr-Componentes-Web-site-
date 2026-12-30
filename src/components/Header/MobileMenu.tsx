import { NavLink } from 'react-router-dom';
import { useQuote } from '../../quote/QuoteContext';

type Props = {
  open: boolean;
  onClose: () => void;
};

type MobileLink = { label: string; to?: string };
const LINKS: MobileLink[] = [
  { label: 'ARRIENDO DE EQUIPOS', to: '/arriendo' },
  { label: 'COMPRA DE EQUIPOS', to: '/compra' },
  // TODO: reactivar "SERVICIO TÉCNICO" cuando exista la página.
  { label: 'RESPALDO' },
  { label: 'EMPRESA' },
  { label: 'NOVEDADES' },
];

export default function MobileMenu({ open, onClose }: Props) {
  const { openQuote } = useQuote();
  if (!open) return null;
  return (
    <div
      id="jr-mobile-menu"
      className="mx-4 mt-2 bg-jr-bg border border-[#3a3a3a] rounded-xl p-2 flex flex-col font-antonio text-[18px] tracking-[0.02em] min-[1101px]:hidden"
    >
      {LINKS.map((l) =>
        l.to ? (
          <NavLink
            key={l.label}
            to={l.to}
            end
            onClick={onClose}
            className={({ isActive }) =>
              `p-3 ${isActive ? 'border-l-[3px] border-jr-red' : ''}`
            }
          >
            {l.label}
          </NavLink>
        ) : (
          <a key={l.label} href="#" onClick={onClose} className="p-3">
            {l.label}
          </a>
        ),
      )}
      <button
        type="button"
        onClick={() => {
          onClose();
          openQuote();
        }}
        className="mt-1.5 bg-jr-red text-white font-bold p-3 rounded-full text-center border-0 cursor-pointer"
      >
        COTIZACIÓN RÁPIDA
      </button>
    </div>
  );
}
