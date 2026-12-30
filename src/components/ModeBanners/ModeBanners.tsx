import { useNavigate } from 'react-router-dom';

// Dos banners-imagen (venta / arriendo). El titulo y las etiquetas vienen
// dentro del PNG: aqui el componente solo encuadra la imagen como boton.
export default function ModeBanners() {
  const navigate = useNavigate();

  const goVenta = () => navigate('/compra');
  const goArriendo = () => navigate('/arriendo');

  return (
    <section
      aria-label="Modalidades"
      className="px-4"
      style={{ padding: 'calc(32 * var(--u)) 16px calc(16 * var(--u))' }}
    >
      <div
        className="mx-auto flex flex-wrap items-center justify-between"
        style={{
          maxWidth: 'calc(1468 * var(--u))',
          rowGap: 20,
          columnGap: 'calc(15 * var(--u))',
        }}
      >
        <BannerButton
          aria="Equipos para venta — stock disponible"
          image="/assets/banner_venta_v2.png"
          ratio="727 / 376"
          onClick={goVenta}
        />
        <BannerButton
          aria="Equipos para arriendo — soluciones a medida"
          image="/assets/banner_arriendo_eq_v2.png"
          ratio="726 / 376"
          onClick={goArriendo}
        />
      </div>

      <style>{`
        .jr-mode-banner {
          position: relative;
          flex: 1 1 360px;
          max-width: calc(727 * var(--u));
          padding: 0;
          border: 0;
          background: transparent;
          cursor: pointer;
          display: block;
          transition: transform 300ms ease, filter 300ms ease;
        }
        .jr-mode-banner:hover,
        .jr-mode-banner:focus-visible {
          transform: translateY(-8px) scale(1.02);
          filter: drop-shadow(0 18px 30px rgba(0,0,0,0.55));
        }
        .jr-mode-banner:focus-visible {
          outline: 2px solid #d20f32;
          outline-offset: 4px;
        }
        @media (prefers-reduced-motion: reduce) {
          .jr-mode-banner,
          .jr-mode-banner:hover,
          .jr-mode-banner:focus-visible {
            transform: none;
            transition: none;
          }
        }
        @media (max-width: 760px) {
          .jr-mode-banner { max-width: 100%; flex-basis: 100%; }
        }
      `}</style>
    </section>
  );
}

function BannerButton({
  aria,
  image,
  ratio,
  onClick,
}: {
  aria: string;
  image: string;
  ratio: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="jr-mode-banner"
      aria-label={aria}
      onClick={onClick}
    >
      <img
        src={image}
        alt=""
        style={{
          width: '100%',
          aspectRatio: ratio,
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </button>
  );
}
