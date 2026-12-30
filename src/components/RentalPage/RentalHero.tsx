import type { ReactNode } from 'react';

// Hero de /arriendo. Mismo alto y degradados que el Hero de inicio pero con
// contenido en flujo normal (para que crezca en movil) y fondo
// banner_arriendo.jpg.
export default function RentalHero() {
  return (
    <section
      aria-label="Arriendo de equipos"
      className="relative w-full overflow-hidden"
      style={{
        backgroundImage: "url('/assets/banner_arriendo.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: '#141414',
        minHeight: 520,
        padding:
          'max(150px, calc(188 * var(--u))) 16px calc(90 * var(--u))',
      }}
    >
      {/* Degradado superior */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-0"
        style={{
          height: '30%',
          background:
            'linear-gradient(180deg, rgba(32,32,32,0.95) 0%, rgba(32,32,32,0) 100%)',
          pointerEvents: 'none',
        }}
      />
      {/* Degradado inferior */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0"
        style={{
          bottom: -1,
          height: '26%',
          background:
            'linear-gradient(180deg, rgba(32,32,32,0) 0%, rgba(32,32,32,0.75) 60%, #202020 100%)',
          pointerEvents: 'none',
        }}
      />

      <div
        className="relative mx-auto flex flex-col"
        style={{
          maxWidth: 'calc(1440 * var(--u))',
          gap: 'calc(28 * var(--u))',
        }}
      >
        <h1
          className="m-0 font-antonio font-bold text-white"
          style={{
            fontSize: 'max(32px, calc(70 * var(--u)))',
            lineHeight: 1.1,
            maxWidth: 'calc(860 * var(--u))',
          }}
        >
          ARRIENDO DE EQUIPOS DE TORQUE
          <br />
          CRÍTICO Y LEVANTE HIDRÁULICO
        </h1>
        <p
          className="m-0 font-inter font-bold text-white"
          style={{
            fontSize: 'max(14px, calc(24 * var(--u)))',
            lineHeight: 1.4,
            maxWidth: 'calc(860 * var(--u))',
          }}
        >
          Evita detenciones millonarias y tiempos de importación. Arrendamos
          equipos certificados bajo ISO 17025 por días, semanas o proyecto
          completo, con despacho directo desde Antofagasta, Calama y Santiago.
        </p>

        <div
          className="flex flex-wrap"
          style={{ gap: 'calc(26 * var(--u))' }}
        >
          <CapabilityCard
            width={380}
            icon={<IconTorqueWrench />}
            tag="Capacidad de Torque Controlado"
            main="RANGOS DE TORQUE: 500 A 17.000 LB-PIE"
            note="(HASTA 44.095 NM)"
          />
          <CapabilityCard
            width={431}
            icon={<IconLiftJack />}
            tag="Capacidad de Izaje y Sostenimiento"
            main="LEVANTE HIDRÁULICO: DESDE 200 TONELADAS Y MÁS"
            note="(PREVIA VALIDACIÓN TÉCNICA)"
          />
        </div>

        <p
          className="m-0 font-inter font-semibold text-white"
          style={{
            fontSize: 'max(14px, calc(20 * var(--u)))',
            letterSpacing: '0.04em',
            marginTop: 'calc(8 * var(--u))',
          }}
        >
          FLOTA CALIBRADA LISTA PARA FAENA • RESPUESTA INMEDIATA
        </p>
      </div>
    </section>
  );
}

function CapabilityCard({
  width,
  icon,
  tag,
  main,
  note,
}: {
  width: number;
  icon: ReactNode;
  tag: string;
  main: string;
  note: string;
}) {
  return (
    <article
      className="flex items-center"
      style={{
        boxSizing: 'border-box',
        width: `calc(${width} * var(--u))`,
        maxWidth: '100%',
        minHeight: 'max(130px, calc(147 * var(--u)))',
        padding: 'calc(16 * var(--u)) calc(22 * var(--u))',
        border: '4px solid #D20F32',
        borderRadius: 16,
        background:
          'linear-gradient(110deg, #353434 48%, #9C1530 100%)',
        gap: 'calc(18 * var(--u))',
      }}
    >
      <div
        aria-hidden="true"
        className="flex items-center justify-center flex-none"
        style={{
          width: 56,
          height: 56,
          color: '#ffffff',
        }}
      >
        {icon}
      </div>
      <div className="flex flex-col" style={{ gap: 4 }}>
        <div
          className="font-inter font-bold"
          style={{
            color: '#FF6B7D',
            fontSize: 'max(12px, calc(16 * var(--u)))',
            letterSpacing: '0.02em',
          }}
        >
          {tag}
        </div>
        <div
          className="font-antonio font-bold text-white"
          style={{
            fontSize: 'max(15px, calc(20 * var(--u)))',
            lineHeight: 1.15,
          }}
        >
          {main}
        </div>
        <div
          className="font-antonio"
          style={{
            color: '#C1BEBE',
            fontWeight: 300,
            fontSize: 'max(13px, calc(20 * var(--u)))',
          }}
        >
          {note}
        </div>
      </div>
    </article>
  );
}

// Iconos SVG propios (los del Figma no se pueden exportar).
function IconTorqueWrench() {
  return (
    <svg
      viewBox="0 0 48 48"
      width="40"
      height="40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M31 10a7 7 0 0 1 8.5 8.5l-3.5 3.5-5-5 3.5-3.5" />
      <path d="M34 22l-18 18-6-6 18-18" />
      <path d="M10 34v4h4" />
    </svg>
  );
}

function IconLiftJack() {
  return (
    <svg
      viewBox="0 0 48 48"
      width="40"
      height="40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 40h32" />
      <rect x="18" y="20" width="12" height="12" />
      <path d="M18 26l-6 6M30 26l6 6" />
      <path d="M22 20v-6M26 20v-6" />
      <path d="M20 14h8" />
    </svg>
  );
}
