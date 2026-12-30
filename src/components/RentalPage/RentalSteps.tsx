import { RENTAL_STEPS } from '../../data/rentalSteps';
import { useQuote } from '../../quote/QuoteContext';

export default function RentalSteps() {
  const { openQuote, setModality } = useQuote();

  const startFlow = (el: HTMLElement | null) => {
    // El flujo de arriendo arranca en el drawer con modality='arriendo'
    // preseleccionada.
    setModality('arriendo');
    openQuote(el);
  };

  return (
    <section
      aria-labelledby="rental-steps-title"
      className="px-4"
      style={{ padding: 'calc(40 * var(--u)) 16px calc(90 * var(--u))' }}
    >
      <div className="mx-auto max-w-container flex flex-col gap-u-[36]">
        <div
          className="flex flex-wrap items-end justify-between"
          style={{ gap: 'calc(24 * var(--u))' }}
        >
          <h2
            id="rental-steps-title"
            className="m-0 font-antonio font-bold text-white"
            style={{
              fontSize: 'max(32px, calc(75 * var(--u)))',
              lineHeight: 1.05,
              maxWidth: 'calc(900 * var(--u))',
            }}
          >
            FLUJO DE ARRIENDO EN 4 PASOS
          </h2>
          <button
            type="button"
            onClick={(e) => startFlow(e.currentTarget)}
            className="bg-jr-red text-white font-antonio font-bold border-0 cursor-pointer rounded-u-[12] text-umin-[18/22] tracking-[0.02em]"
            style={{
              width: 'min(100%, calc(349 * var(--u)))',
              minWidth: 'min(100%, 240px)',
              minHeight: 'max(52px, calc(72 * var(--u)))',
              padding: '0 calc(24 * var(--u))',
            }}
          >
            INICIAR PASO 1 AHORA
          </button>
        </div>

        <div
          className="grid"
          style={{
            gridTemplateColumns:
              'repeat(auto-fit, minmax(min(100%, 260px), calc(342 * var(--u))))',
            gap: 'calc(24 * var(--u))',
            justifyContent: 'space-between',
          }}
        >
          {RENTAL_STEPS.map((s, i) => {
            const active = i === 0;
            return (
              <article
                key={s.n}
                className="jr-rstep box-border flex flex-col"
                style={{
                  maxWidth: 'calc(342 * var(--u))',
                  minHeight: active
                    ? 'calc(251 * var(--u))'
                    : 'calc(237 * var(--u))',
                  padding: 'calc(38 * var(--u)) calc(36 * var(--u)) calc(24 * var(--u))',
                  borderRadius: 16,
                  border: `4px solid ${active ? '#D20F32' : '#6E6D6D'}`,
                  background: active
                    ? 'linear-gradient(180deg, #1D2027 40%, #A3132F 100%)'
                    : '#1D2027',
                  marginTop: active ? 0 : 'calc(29 * var(--u))',
                  gap: 'calc(10 * var(--u))',
                  transition: 'transform 200ms ease, border-color 200ms ease, box-shadow 200ms ease',
                }}
              >
                <div
                  className="font-inter font-bold"
                  style={{
                    color: '#FF4D63',
                    fontSize: 'max(22px, calc(36 * var(--u)))',
                    letterSpacing: '0.02em',
                  }}
                >
                  Etapa {s.n}
                </div>
                <h3
                  className="m-0 font-antonio font-bold text-white"
                  style={{
                    fontSize: 'max(16px, calc(20 * var(--u)))',
                    lineHeight: 1.1,
                  }}
                >
                  {s.title}
                </h3>
                <p
                  className="m-0 font-inter font-bold"
                  style={{
                    color: '#C1BEBE',
                    fontSize: 'max(12px, calc(14 * var(--u)))',
                    lineHeight: 1.35,
                  }}
                >
                  {s.body}
                </p>
              </article>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (min-width: 1101px) {
          .jr-rstep:hover,
          .jr-rstep:focus-within {
            transform: translateY(-10px);
            border-color: #D20F32;
            box-shadow: 0 18px 30px rgba(210,15,50,0.18);
          }
        }
      `}</style>
    </section>
  );
}
