import { useLocations } from '../../lib/hooks/useLandingData';

export default function Footer() {
  const { data: LOCATIONS = [] } = useLocations();
  return (
    <footer
      className="px-4"
      style={{
        padding:
          'calc(24 * var(--u)) 16px max(96px, calc(36 * var(--u)))',
        background: 'rgba(15, 15, 15, 0.72)',
        backdropFilter: 'blur(2px)',
      }}
    >
      <div className="max-w-container mx-auto">
        <div
          className="jr-foot-row flex justify-between items-start"
          style={{ gap: 32 }}
        >
          {/* Logo + barra + frase */}
          <div
            className="flex items-start"
            style={{
              gap: 'calc(18 * var(--u))',
              paddingTop: 'calc(38 * var(--u))',
            }}
          >
            <img
              src="/assets/logo.png"
              alt="JR Componentes"
              className="object-contain block"
              style={{
                width: 'max(150px, calc(232 * var(--u)))',
                height: 'max(82px, calc(127 * var(--u)))',
              }}
            />
            <div
              aria-hidden="true"
              className="flex-none"
              style={{
                width: 4,
                height: 'max(80px, calc(120 * var(--u)))',
                background: '#d20f32',
                marginTop: 'calc(12 * var(--u))',
              }}
            />
            <p
              className="m-0 font-inter font-medium text-umin-[14/21] leading-[1.2] text-white"
              style={{
                margin: 'calc(27 * var(--u)) 0 0 calc(23 * var(--u))',
                maxWidth: 'calc(250 * var(--u))',
                minWidth: 150,
              }}
            >
              Torque, hidráulica y servicio técnico para operaciones críticas.
            </p>
          </div>

          {/* 3 sedes */}
          <div
            className="jr-foot-locs flex ml-auto"
            style={{
              gap: 'calc(40 * var(--u))',
              marginRight: 'calc(48 * var(--u))',
            }}
          >
            {LOCATIONS.map((lo) => (
              <div
                key={lo.city}
                className="flex flex-col"
                style={{ gap: 'calc(12 * var(--u))', minWidth: 150 }}
              >
                <svg
                  aria-hidden="true"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#d20f32"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
                  <circle cx="12" cy="9.5" r="2.5" />
                </svg>
                <div
                  className="font-inter font-bold text-umin-[15/21] text-jr-white"
                  style={{ marginTop: 'calc(14 * var(--u))' }}
                >
                  {lo.city}
                </div>
                <div
                  className="font-inter font-normal text-umin-[13/18.6] text-jr-white"
                  style={{ marginTop: 'calc(8 * var(--u))' }}
                >
                  {lo.address}
                </div>
                {lo.noteHref ? (
                  <a
                    href={lo.noteHref}
                    className="font-inter font-normal text-umin-[13/18.6]"
                    style={{ color: '#a3a1a1' }}
                  >
                    {lo.note}
                  </a>
                ) : (
                  <div
                    className="font-inter font-normal text-umin-[13/18.6]"
                    style={{ color: '#a3a1a1' }}
                  >
                    {lo.note}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            height: 4,
            background: '#6e6d6d',
            marginTop: 'calc(48 * var(--u))',
          }}
        />

        <div
          className="jr-foot-bottom flex justify-between items-center"
          style={{
            gap: 12,
            paddingTop: 'calc(22 * var(--u))',
          }}
        >
          <p className="m-0 font-inter font-light text-umin-[13/20] text-white">
            © 2026 JR Componentes • Todos los derechos reservados • by
            TENDENCIA PIXEL
          </p>
          <div
            className="flex items-center"
            style={{
              gap: 'calc(16 * var(--u))',
              marginRight: 'calc(-17 * var(--u))',
            }}
          >
            <a
              href="#"
              aria-label="Instagram"
              className="flex items-center justify-center"
              style={{ width: 46, height: 46 }}
            >
              <svg
                aria-hidden="true"
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.6"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="#ffffff" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="Facebook"
              className="flex items-center justify-center"
              style={{ width: 46, height: 46 }}
            >
              <svg
                aria-hidden="true"
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="LinkedIn"
              className="flex items-center justify-center"
              style={{ width: 46, height: 46 }}
            >
              <svg
                aria-hidden="true"
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M8 11v5M8 8v0.01M12 16v-5M12 13a2 2 0 0 1 4 0v3" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
