import { useCallback, useEffect, useRef, useState } from 'react';
import { useAllies } from '../../lib/hooks/useLandingData';
import AllyCard from './AllyCard';

const AUTOPLAY_MS = 5000;

export default function AlliesCarousel() {
  const { data: ALLIES = [], isLoading } = useAllies();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // Lock que suprime el cálculo de índice por scroll mientras se anima un
  // desplazamiento programático: evita que un scroll intermedio reinicie
  // el índice activo cuando el scroll real no puede completar el objetivo
  // (anchos donde mandatory snap atrapa el scroll en 0).
  const programmaticLock = useRef(0);
  const total = ALLIES.length;

  const goTo = useCallback(
    (i: number) => {
      // Reflejamos la intención del usuario en el índice activo aunque el
      // scroll no cambie.
      setActive((prev) => (prev === i ? prev : i));
      const track = trackRef.current;
      if (!track) return;
      const cards = track.querySelectorAll<HTMLElement>('[data-ally-card]');
      const target = cards[i];
      if (!target) return;
      const trackRect = track.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const left = track.scrollLeft + (targetRect.left - trackRect.left);
      programmaticLock.current = Date.now() + 700;
      // Con snap mandatory + scroll-behavior smooth el navegador puede
      // cancelar un scroll programático si el objetivo cae fuera de los
      // snap points alcanzables. Suspendemos ambos durante el movimiento.
      const prevSnap = track.style.scrollSnapType;
      const prevBeh = track.style.scrollBehavior;
      track.style.scrollSnapType = 'none';
      track.style.scrollBehavior = 'auto';
      track.scrollLeft = left;
      track.style.scrollBehavior = 'smooth';
      window.setTimeout(() => {
        track.style.scrollSnapType = prevSnap;
        track.style.scrollBehavior = prevBeh;
      }, 50);
    },
    [],
  );

  const next = useCallback(() => goTo((active + 1) % total), [goTo, active, total]);
  const prev = useCallback(
    () => goTo((active - 1 + total) % total),
    [goTo, active, total],
  );

  // Índice activo según el scroll: round(scrollLeft / paso) y, al final, el último.
  const onScroll = useCallback(() => {
    if (Date.now() < programmaticLock.current) return;
    const track = trackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll<HTMLElement>('[data-ally-card]');
    if (cards.length < 2) return;
    const a = cards[0].getBoundingClientRect();
    const b = cards[1].getBoundingClientRect();
    const step = b.left - a.left;
    if (step <= 0) return;
    const atEnd =
      track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    const idx = atEnd ? total - 1 : Math.round(track.scrollLeft / step);
    setActive((prev) => (prev === idx ? prev : Math.max(0, Math.min(total - 1, idx))));
  }, [total]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  }, [onScroll]);

  // Autoplay: pausado con hover, focus-within y pestaña oculta; desactivado
  // con prefers-reduced-motion.
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) return;
    if (paused) return;

    let id: number | null = null;

    function schedule() {
      if (document.hidden) return;
      id = window.setTimeout(() => {
        setActive((a) => {
          const nextIdx = (a + 1) % total;
          goTo(nextIdx);
          return a; // el onScroll actualiza el índice real
        });
        schedule();
      }, AUTOPLAY_MS);
    }
    schedule();

    function onVisibility() {
      if (document.hidden) {
        if (id !== null) window.clearTimeout(id);
      } else {
        schedule();
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      if (id !== null) window.clearTimeout(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [paused, total, goTo]);

  if (isLoading || total === 0) {
    return (
      <div
        aria-busy={isLoading ? 'true' : undefined}
        aria-label="Cargando aliados"
        className="flex gap-u-[32]"
        style={{ marginTop: 'calc(51 * var(--u))', padding: '30px 6px 34px', overflow: 'hidden' }}
      >
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="rounded-u-[16] animate-pulse flex-none"
            style={{
              background: '#2A2A2A',
              width: 'calc(360 * var(--u))',
              maxWidth: '85vw',
              aspectRatio: '360 / 420',
            }}
          />
        ))}
      </div>
    );
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Aliados estratégicos"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        // Solo despausar cuando el foco sale del contenedor
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setPaused(false);
        }
      }}
      className="outline-none"
      style={{ marginTop: 'calc(51 * var(--u))' }}
    >
      {/* Pista */}
      <div
        ref={trackRef}
        className="jr-ally-track flex"
        style={{
          gap: 'calc(32 * var(--u))',
          overflowX: 'auto',
          overflowY: 'visible',
          scrollSnapType: 'x mandatory',
          scrollBehavior: 'smooth',
          padding: '30px 6px 34px',
        }}
      >
        {ALLIES.map((ally) => (
          <div key={ally.id} data-ally-card>
            <AllyCard ally={ally} />
          </div>
        ))}
      </div>

      {/* Controles */}
      <div
        className="flex flex-wrap items-center justify-between gap-y-3"
        style={{ marginTop: 'calc(18 * var(--u))' }}
      >
        <ul
          className="list-none p-0 m-0 flex items-center gap-2"
          aria-label="Ir a un aliado"
        >
          {ALLIES.map((_, i) => {
            const on = i === active;
            return (
              <li key={i}>
                <button
                  type="button"
                  aria-label={`Ir al aliado ${i + 1}`}
                  aria-current={on ? 'true' : undefined}
                  onClick={() => goTo(i)}
                  className="bg-transparent border-0 cursor-pointer flex items-center justify-center"
                  style={{ width: 44, height: 44 }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      display: 'block',
                      width: on ? 28 : 8,
                      height: 8,
                      borderRadius: 999,
                      background: on ? '#D20F32' : '#6E6D6D',
                      transition: 'width .3s ease, background-color .3s ease',
                    }}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Aliado anterior"
            onClick={prev}
            className="flex items-center justify-center cursor-pointer"
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'transparent',
              border: '1px solid #6E6D6D',
              color: '#fff',
            }}
          >
            <ArrowIcon direction="prev" />
          </button>
          <button
            type="button"
            aria-label="Aliado siguiente"
            onClick={next}
            className="flex items-center justify-center cursor-pointer"
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: '#D20F32',
              border: '0',
              color: '#fff',
            }}
          >
            <ArrowIcon direction="next" />
          </button>
        </div>
      </div>
    </div>
  );
}

function ArrowIcon({ direction }: { direction: 'prev' | 'next' }) {
  const isPrev = direction === 'prev';
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#fff"
      strokeWidth="2.4"
      strokeLinecap="round"
    >
      {isPrev ? <path d="M15 6l-6 6 6 6" /> : <path d="M9 6l6 6-6 6" />}
    </svg>
  );
}
