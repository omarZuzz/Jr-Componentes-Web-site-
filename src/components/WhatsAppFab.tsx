export default function WhatsAppFab() {
  return (
    <a
      href="https://wa.me/56931148732"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Habla con un especialista por WhatsApp"
      className="fixed z-50 flex items-center gap-x-u-[14] bg-jr-bg border border-[#3a3a3a] shadow-jrFab rounded-full"
      style={{
        right: 'max(16px, calc(71 * var(--u)))',
        bottom: 'max(16px, calc(28 * var(--u)))',
        padding:
          'calc(10 * var(--u)) calc(18 * var(--u)) calc(10 * var(--u)) calc(14 * var(--u))',
      }}
    >
      <span
        aria-hidden="true"
        className="rounded-full bg-jr-wsp flex items-center justify-center flex-none w-umin-[32/37] h-umin-[32/37]"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 20l1.3-4A8 8 0 1 1 8.5 19z" />
          <path d="M9.5 9.5c0 2.5 2.5 5 5 5l1-1.5-2-1-1 1c-.8-.3-1.7-1.2-2-2l1-1-1-2z" />
        </svg>
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="font-bold tracking-[0.04em] text-umin-[11/12]">
          HABLA CON UN<br />ESPECIALISTA
        </span>
        <span className="font-light text-umin-[11/14]">¿Qué equipo requieres?</span>
      </span>
    </a>
  );
}
