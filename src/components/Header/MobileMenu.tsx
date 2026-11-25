import { useQuote } from '../../quote/QuoteContext';

type Props = {
  open: boolean;
  onClose: () => void;
};

const LINKS = [
  { label: 'ARRIENDO DE EQUIPOS', active: true },
  { label: 'STOCK DISPONIBLE', active: false },
  { label: 'SERVICIO TÉCNICO', active: false },
  { label: 'RESPALDO', active: false },
  { label: 'EMPRESA', active: false },
  { label: 'NOVEDADES', active: false },
];

export default function MobileMenu({ open, onClose }: Props) {
  const { openQuote } = useQuote();
  if (!open) return null;
  return (
    <div
      id="jr-mobile-menu"
      className="mx-4 mt-2 bg-jr-bg border border-[#3a3a3a] rounded-xl p-2 flex flex-col font-antonio text-[18px] tracking-[0.02em] min-[1101px]:hidden"
    >
      {LINKS.map((l) => (
        <a
          key={l.label}
          href="#"
          aria-current={l.active ? 'page' : undefined}
          onClick={onClose}
          className={`p-3 ${l.active ? 'border-l-[3px] border-jr-red' : ''}`}
        >
          {l.label}
        </a>
      ))}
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
