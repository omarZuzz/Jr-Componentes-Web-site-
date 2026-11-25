import AlliesCarousel from './AlliesCarousel';

export default function AlliesSection() {
  return (
    <section
      className="jr-allies relative bg-jr-bg bg-cover overflow-hidden px-4"
      aria-labelledby="aliados-title"
      style={{
        backgroundPosition: 'center top',
        padding: 'calc(98 * var(--u)) 16px calc(90 * var(--u))',
      }}
    >
      {/* Degradado superior */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-0"
        style={{
          height: '36%',
          background:
            'linear-gradient(180deg, #202020 0%, rgba(32,32,32,0) 100%)',
        }}
      />
      {/* Degradado inferior */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 -bottom-px"
        style={{
          height: '14%',
          background:
            'linear-gradient(180deg, rgba(32,32,32,0) 0%, rgba(32,32,32,0.85) 100%)',
        }}
      />

      <div className="relative mx-auto max-w-container">
        <div className="h-px bg-jr-border" />
        <div
          className="flex flex-wrap items-start pt-u-[39]"
          style={{ gap: '20px 0' }}
        >
          <h2
            id="aliados-title"
            className="jr-ally-title m-0 font-antonio font-bold text-umin-[36/70] leading-[1.12] text-white"
            style={{
              width: 'calc(580 * var(--u))',
              marginRight: 'calc(37 * var(--u))',
            }}
          >
            El Poder de Nuestros Aliados Estratégicos
          </h2>
          <div
            className="jr-ally-bar flex-none"
            aria-hidden="true"
            style={{
              width: '7px',
              height: 'calc(163 * var(--u))',
              background: '#d20f32',
              margin: 'calc(11 * var(--u)) calc(53 * var(--u)) 0 0',
            }}
          />
          <p
            className="m-0 font-inter font-extrabold text-umin-[16/23] leading-[1.2] text-jr-white"
            style={{
              marginTop: 'calc(17 * var(--u))',
              flex: '1 1 320px',
              maxWidth: 'calc(673 * var(--u))',
              minWidth: 'min(100%, 300px)',
            }}
          >
            En minería e industria nadie entra a faena sin papeles al día. Cada
            herramienta e intervención de JR Componentes está respaldada por
            acreditaciones internacionales, especialistas certificados en
            fábrica y solidez gremial verificable en pantalla.
          </p>
        </div>

        <AlliesCarousel />
      </div>
    </section>
  );
}
