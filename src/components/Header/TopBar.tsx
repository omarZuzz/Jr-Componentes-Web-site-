type Props = { collapsed: boolean };

/** Barra de contacto superior (#202020, ~50px). Se colapsa al hacer scroll. */
export default function TopBar({ collapsed }: Props) {
  return (
    <div
      className="bg-jr-bg overflow-hidden transition-[max-height,opacity] duration-[250ms] ease-out"
      style={{
        maxHeight: collapsed ? 0 : 80,
        opacity: collapsed ? 0 : 1,
      }}
      aria-hidden={collapsed}
    >
      <div
        className="mx-auto max-w-container px-4 flex items-center justify-between gap-x-6 gap-y-2 flex-wrap min-h-[50px]"
      >
        <div className="flex items-center gap-x-[calc(40*var(--u))]">
          <a
            href="mailto:ventas@jrcomponentes.cl"
            aria-label="ventas@jrcomponentes.cl"
            className="flex items-center gap-2.5 font-bold text-umin-[13/16] min-h-[40px]"
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="2"></rect>
              <path d="M3 7l9 6 9-6"></path>
            </svg>
            <span className="max-[760px]:hidden">ventas@jrcomponentes.cl</span>
          </a>
          <a
            href="tel:+56931148732"
            aria-label="+56 9 3114 8732"
            className="flex items-center gap-2.5 font-bold text-umin-[13/16] min-h-[40px]"
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"></path>
            </svg>
            <span className="max-[760px]:hidden">+56 9 3114 8732</span>
          </a>
        </div>
        <div className="flex items-center gap-2.5 font-bold text-umin-[13/16] text-jr-yellow">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffd230" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"></path>
            <path d="M9 12l2 2 4-4"></path>
          </svg>
          Socio verificado CCS
        </div>
        <div className="flex items-center gap-1 max-[760px]:hidden">
          <a href="#" aria-label="Instagram" className="flex items-center justify-center w-10 h-10">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8">
              <rect x="3" y="3" width="18" height="18" rx="5"></rect>
              <circle cx="12" cy="12" r="4"></circle>
              <circle cx="17.5" cy="6.5" r="0.8" fill="#ffffff"></circle>
            </svg>
          </a>
          <a href="#" aria-label="Facebook" className="flex items-center justify-center w-10 h-10">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z"></path>
            </svg>
          </a>
          <a href="#" aria-label="LinkedIn" className="flex items-center justify-center w-10 h-10">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3"></rect>
              <path d="M8 11v5M8 8v0.01M12 16v-5M12 13a2 2 0 0 1 4 0v3"></path>
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
