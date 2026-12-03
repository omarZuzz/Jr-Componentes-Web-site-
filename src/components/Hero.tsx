import { useEffect, useMemo, useState } from 'react';
import { useQuote } from '../quote/QuoteContext';
import { useHeroSlides } from '../lib/hooks/useLandingData';
import { storageUrl } from '../lib/storage';
import type { HeroSlideRow } from '../types/database';

// Fallback: cuando no hay slides publicadas se muestra la original hardcodeada.
const FALLBACK_SLIDE: Pick<HeroSlideRow, 'image_path' | 'tagline' | 'cta_label'> = {
  image_path: '/assets/hero.jpg',
  tagline: 'Continuidad operacional sin esperas',
  cta_label: 'ACELERA TU OPERACIÓN: COTIZA AQUÍ →',
};

const AUTOPLAY_MS = 6000;
const FADE_MS = 700;

export default function Hero() {
  const { openQuote } = useQuote();
  const { data } = useHeroSlides();

  const slides = useMemo(() => {
    const published = (data ?? []).filter((s) => s.published);
    return published.length > 0 ? published : [FALLBACK_SLIDE as HeroSlideRow];
  }, [data]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Resetea el índice si cambia la cantidad (p. ej. al cargar async).
  useEffect(() => {
    setIndex((i) => (i >= slides.length ? 0 : i));
  }, [slides.length]);

  // Autoplay cuando hay más de una slide y no está en pausa.
  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const t = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [slides.length, paused]);

  const current = slides[index] ?? slides[0];
  // Los campos opcionales se respetan por slide: si una diapositiva no define
  // tagline o CTA, no se muestran (para no superponer texto sobre imagenes
  // que ya lo traen integrado). El FALLBACK_SLIDE solo entra en juego cuando
  // no hay ninguna slide publicada, ya incluido en `slides`.
  const tagline = current?.tagline ?? null;
  const ctaLabel = current?.cta_label ?? null;

  return (
    <section
      aria-label="Nueva serie B-RAD X"
      aria-roledescription={slides.length > 1 ? 'carousel' : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full bg-[#141414] bg-cover bg-center aspect-[1920/900] min-h-[520px] max-[760px]:aspect-auto max-[760px]:min-h-[620px] overflow-hidden"
    >
      {/* Capas de imagen con crossfade */}
      {slides.map((s, i) => (
        <div
          key={s.image_path + i}
          aria-hidden={i !== index}
          className="absolute inset-0 bg-cover bg-center max-[760px]:[background-position:28%_center]"
          style={{
            backgroundImage: `url(${s.image_path.startsWith('/') || s.image_path.startsWith('http') || s.image_path.startsWith('data:') ? s.image_path : storageUrl(s.image_path)})`,
            opacity: i === index ? 1 : 0,
            transition: `opacity ${FADE_MS}ms ease-in-out`,
          }}
        />
      ))}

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

      {/* Indicadores (01 / 02 / 03 …). Si hay slides reales son clicables. */}
      {slides.length > 1 ? (
        <div
          role="tablist"
          aria-label="Diapositivas"
          className="absolute top-1/2 -translate-y-1/2 flex flex-col gap-u-[22] font-antonio font-thin text-jr-white max-[760px]:hidden"
          style={{ left: '85%', width: 'calc(80 * var(--u))', fontSize: 'calc(43 * var(--u))' }}
        >
          {slides.map((_, i) => {
            const active = i === index;
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Ir a diapositiva ${i + 1}`}
                onClick={() => setIndex(i)}
                className="border-0 bg-transparent p-0 text-left cursor-pointer leading-none"
                style={{
                  color: active ? '#fff' : 'rgba(255,255,255,0.45)',
                  transition: 'color 240ms ease',
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </button>
            );
          })}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 font-antonio font-thin text-jr-white max-[760px]:hidden"
          style={{ left: '85%', width: 'calc(80 * var(--u))', fontSize: 'calc(43 * var(--u))' }}
        >
          <div className="absolute" style={{ top: '30.8%' }}>01</div>
          <div
            className="absolute bg-white/80"
            style={{ left: 'calc(46 * var(--u))', top: '37.8%', width: '1px', height: '14.6%' }}
          />
          <div className="absolute" style={{ top: '52.9%' }}>02</div>
          <div className="absolute" style={{ top: '62.4%' }}>03</div>
        </div>
      )}

      {/* Frase */}
      {tagline && (
        <p
          key={`tagline-${index}`}
          className="absolute m-0 font-antonio font-bold leading-[1.2] text-white text-umin-[18/33.5] max-[760px]:left-4 max-[760px]:top-auto max-[760px]:bottom-[150px]"
          style={{
            left: '18.2%',
            top: '75.3%',
            animation: `jrHeroFadeUp ${FADE_MS}ms ease-out`,
          }}
        >
          {tagline}
        </p>
      )}

      {/* CTA */}
      {ctaLabel && (
        <div
          className="absolute left-0 right-0 flex justify-center px-4 max-[760px]:top-auto max-[760px]:bottom-[84px]"
          style={{ top: '86.5%' }}
        >
          <button
            type="button"
            onClick={() => openQuote()}
            className="flex items-center justify-center box-border h-umin-[48/64] px-6 bg-jr-red text-white font-inter font-bold rounded-full whitespace-nowrap text-umin-[16/30] border-0 cursor-pointer"
            style={{ width: 'min(100%, calc(735 * var(--u)))', minWidth: 'min(100%, 300px)' }}
          >
            {ctaLabel}
          </button>
        </div>
      )}

      <style>{`
        @keyframes jrHeroFadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}
