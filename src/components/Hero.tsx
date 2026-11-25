import { useQuote } from '../quote/QuoteContext';

export default function Hero() {
  const { openQuote } = useQuote();
  return (
    <section
      aria-label="Nueva serie B-RAD X"
      className="relative w-full bg-[#141414] bg-cover bg-center aspect-[1920/900] min-h-[520px] max-[760px]:aspect-auto max-[760px]:min-h-[620px] max-[760px]:[background-position:28%_center]"
      style={{ backgroundImage: 'url(/assets/hero.jpg)' }}
    >
      {/* Degradado superior */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-0 h-[30%]"
        style={{
          background:
            'linear-gradient(180deg, rgba(32,32,32,0.95) 0%, rgba(32,32,32,0) 100%)',
        }}
      />
      {/* Degradado inferior */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 -bottom-px h-[22%]"
        style={{
          background:
            'linear-gradient(180deg, rgba(32,32,32,0) 0%, rgba(32,32,32,0.75) 60%, #202020 100%)',
        }}
      />

      {/* Indicadores 01 / 02 / 03 (ocultos en móvil) */}
      <div
        aria-hidden="true"
        className="absolute top-0 bottom-0 font-antonio font-thin text-jr-white max-[760px]:hidden"
        style={{
          left: '85%',
          width: 'calc(80 * var(--u))',
          fontSize: 'calc(43 * var(--u))',
        }}
      >
        <div className="absolute" style={{ top: '30.8%' }}>01</div>
        <div
          className="absolute bg-white/80"
          style={{
            left: 'calc(46 * var(--u))',
            top: '37.8%',
            width: '1px',
            height: '14.6%',
          }}
        />
        <div className="absolute" style={{ top: '52.9%' }}>02</div>
        <div className="absolute" style={{ top: '62.4%' }}>03</div>
      </div>

      {/* Frase */}
      <p
        className="absolute m-0 font-antonio font-bold leading-[1.2] text-white text-umin-[18/33.5] max-[760px]:left-4 max-[760px]:top-auto max-[760px]:bottom-[150px]"
        style={{ left: '18.2%', top: '75.3%' }}
      >
        Continuidad operacional sin esperas
      </p>

      {/* CTA */}
      <div
        className="absolute left-0 right-0 flex justify-center px-4 max-[760px]:top-auto max-[760px]:bottom-[84px]"
        style={{ top: '86.5%' }}
      >
        <button
          type="button"
          onClick={() => openQuote()}
          className="flex items-center justify-center box-border h-umin-[48/64] px-6 bg-jr-red text-white font-inter font-bold rounded-full whitespace-nowrap text-umin-[16/30] border-0 cursor-pointer"
          style={{
            width: 'min(100%, calc(735 * var(--u)))',
            minWidth: 'min(100%, 300px)',
          }}
        >
          ACELERA TU OPERACIÓN: COTIZA AQUÍ →
        </button>
      </div>
    </section>
  );
}
