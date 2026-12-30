import { useEffect, useRef, useState } from 'react';
import { useVideos } from '../../lib/hooks/useLandingData';
import VideoLightbox from './VideoLightbox';

// 3 posiciones visibles: [0] centro, [1] izquierda, [2] derecha
const SLOTS = [
  { left: '31.76%', top: '21.33%', width: '36.94%', height: '63.87%' },
  { left: '0%',     top: '28%',    width: '29.46%', height: '51.66%' },
  { left: '70.77%', top: '28%',    width: '29.23%', height: '50.68%' },
];
const AUTO_ADVANCE_MS = 5000;

export default function VideoReel() {
  const { data: REEL_VIDEOS = [] } = useVideos();
  const [center, setCenter] = useState(0);
  const [lightbox, setLightbox] = useState(-1);
  const n = REEL_VIDEOS.length;
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (n < 2 || lightbox >= 0) return;
    timerRef.current = window.setInterval(() => {
      setCenter((c) => (c + 1) % n);
    }, AUTO_ADVANCE_MS);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [n, lightbox]);

  return (
    <section
      aria-labelledby="potencia-title"
      className="relative px-4"
      style={{ padding: 'calc(55 * var(--u)) 16px calc(40 * var(--u))' }}
    >
      <div
        className="max-w-container mx-auto flex flex-wrap items-start justify-between"
        style={{ gap: '40px 0' }}
      >
        {/* Columna izquierda: título + párrafo + CTA */}
        <div
          className="jr-pot-text flex flex-col items-start"
          style={{
            width: 'calc(545 * var(--u))',
            margin: 'calc(120 * var(--u)) 0 0 calc(-15 * var(--u))',
          }}
        >
          <h2
            id="potencia-title"
            className="m-0 font-antonio font-bold text-umin-[36/70] leading-[1.12] text-white"
          >
            POTENCIA CALIBRADA
            <br />
            EN ACCIÓN
          </h2>
          <p
            className="m-0 font-inter font-medium text-umin-[14/18] leading-[1.3] text-white"
            style={{
              margin: 'calc(84 * var(--u)) 0 0 calc(5 * var(--u))',
              maxWidth: 'calc(394 * var(--u))',
              minWidth: 'min(100%, 280px)',
            }}
          >
            En una parada de planta, cada hora detenida cuesta millones.
            Abastecemos tus operaciones críticas con flota de arriendo y venta
            de llaves inalámbricas B-RAD Xtreme y sistemas hidráulicos
            TorsionX, listos para entrar a faena hoy mismo.
          </p>
          <a
            href="#casos-title"
            className="box-border flex items-center justify-center bg-jr-red text-white font-antonio font-bold text-umin-[20/31] rounded-u-[16]"
            style={{
              margin: 'calc(36 * var(--u)) 0 0 calc(15 * var(--u))',
              width: 'calc(363 * var(--u))',
              minWidth: 'min(100%, 260px)',
              minHeight: 'max(52px, calc(72 * var(--u)))',
              letterSpacing: '0.02em',
            }}
          >
            VER CASOS DE APLICACIÓN
          </a>
        </div>

        {/* Columna derecha: carrete */}
        <div
          role="region"
          aria-label="Carrete de videos"
          className="jr-reel relative"
          style={{
            width: 'calc(869 * var(--u))',
            aspectRatio: '869 / 811',
            marginRight: 'calc(8 * var(--u))',
          }}
        >
          {/* Recuadros decorativos */}
          <div
            aria-hidden="true"
            className="absolute rounded-u-[16]"
            style={{
              left: '8.98%',
              top: 0,
              width: '40.28%',
              height: '29.6%',
              border: '1px solid rgba(210,15,50,0.65)',
              background:
                'linear-gradient(200deg, rgba(210,15,50,0.28) 13%, #15181e 98%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute rounded-u-[16]"
            style={{
              left: '57.42%',
              top: '70.4%',
              width: '40.28%',
              height: '29.6%',
              border: '1px solid rgba(210,15,50,0.65)',
              background:
                'linear-gradient(200deg, rgba(210,15,50,0.28) 13%, #15181e 98%)',
            }}
          />

          {/* Flechas de navegacion. Posicionadas fuera del slot lateral
              correspondiente para no superponerse al video central. */}
          {n > 1 && (
            <>
              <button
                type="button"
                aria-label="Video anterior"
                onClick={() => setCenter((c) => (c - 1 + n) % n)}
                className="jr-reel-arrow"
                style={{
                  position: 'absolute',
                  left: '-2%',
                  top: '53.9%',
                  transform: 'translate(-100%, -50%)',
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: '#d20f32',
                  border: 0,
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 4,
                }}
              >
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Video siguiente"
                onClick={() => setCenter((c) => (c + 1) % n)}
                className="jr-reel-arrow"
                style={{
                  position: 'absolute',
                  right: '-2%',
                  top: '50.2%',
                  transform: 'translate(100%, -50%)',
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: '#d20f32',
                  border: 0,
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 4,
                }}
              >
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}

          {REEL_VIDEOS.map((v, i) => {
            const off = n > 0 ? (i - center + n) % n : 0;
            if (off >= SLOTS.length) return null;
            const slot = SLOTS[off];
            const isCenter = off === 0;
            const label = isCenter
              ? `Ampliar y reproducir con sonido: ${v.title}`
              : `Ver video: ${v.title}`;
            return (
              <button
                key={i}
                type="button"
                className="jr-reel-item absolute p-0 border-0 overflow-hidden cursor-pointer"
                onClick={() => {
                  if (isCenter) setLightbox(i);
                  else setCenter(i);
                }}
                aria-label={label}
                style={{
                  left: slot.left,
                  top: slot.top,
                  width: slot.width,
                  height: slot.height,
                  zIndex: isCenter ? 3 : 1,
                  borderRadius: 'calc(30 * var(--u))',
                  background: '#111',
                }}
              >
                {isCenter && v.src ? (
                  <video
                    src={v.src}
                    poster={v.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover block"
                  />
                ) : (
                  <img
                    src={v.poster}
                    alt=""
                    className="w-full h-full object-cover block"
                    style={{ opacity: isCenter ? 1 : 0.85 }}
                  />
                )}
                {isCenter && (
                  <span
                    aria-hidden="true"
                    className="absolute flex items-center justify-center"
                    style={{
                      right: 14,
                      bottom: 14,
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: 'rgba(32,32,32,0.75)',
                    }}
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
                      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {lightbox >= 0 && (
        <VideoLightbox
          video={REEL_VIDEOS[lightbox]}
          onClose={() => setLightbox(-1)}
        />
      )}

      <style>{`
        .jr-reel-arrow { transition: background-color 180ms ease, transform 180ms ease; }
        .jr-reel-arrow:hover,
        .jr-reel-arrow:focus-visible { background-color: #EE0019; }
        .jr-reel-arrow:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
        @media (max-width: 760px) {
          .jr-reel-arrow { width: 40px; height: 40px; }
        }
      `}</style>
    </section>
  );
}
