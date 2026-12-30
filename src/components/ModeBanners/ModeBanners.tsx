import { useNavigate } from 'react-router-dom';

// Dos botones-banner (venta / arriendo). El marco blanco viene en la imagen.
// En /arriendo aun no existe ruta publica cuando este archivo nace, pero
// App.tsx registra Route /arriendo. "Equipos para venta" hace scroll al
// catalogo del inicio hasta que exista la vista de venta.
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
        className="mx-auto flex flex-wrap items-stretch justify-between"
        style={{
          maxWidth: 'calc(1460 * var(--u))',
          gap: 'calc(30 * var(--u))',
        }}
      >
        <BannerButton
          label="EQUIPOS PARA VENTA"
          aria="Ver equipos para venta"
          image="/assets/banner_venta.png"
          onClick={goVenta}
        />
        <BannerButton
          label="EQUIPOS PARA ARRIENDO"
          aria="Ver equipos para arriendo"
          image="/assets/banner_arriendo_eq.png"
          onClick={goArriendo}
        />
      </div>

      <style>{`
        .jr-mode-banner {
          position: relative;
          flex: 1 1 360px;
          max-width: calc(725 * var(--u));
          padding: 0 0 calc(40 * var(--u));
          border: 0;
          background: transparent;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: transform 300ms ease, filter 300ms ease;
        }
        .jr-mode-banner:hover,
        .jr-mode-banner:focus-visible {
          transform: translateY(-8px) scale(1.02);
          filter: drop-shadow(0 18px 24px rgba(0,0,0,0.45));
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
      `}</style>
    </section>
  );
}

function BannerButton({
  label,
  aria,
  image,
  onClick,
}: {
  label: string;
  aria: string;
  image: string;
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
          aspectRatio: '741 / 350',
          objectFit: 'contain',
          display: 'block',
        }}
      />
      <span
        style={{
          position: 'absolute',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          whiteSpace: 'nowrap',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'max(48px, calc(69 * var(--u)))',
          padding: '0 max(22px, calc(36 * var(--u)))',
          background: '#d20f32',
          borderRadius: 999,
          color: '#ffffff',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 700,
          fontSize: 'max(16px, calc(30 * var(--u)))',
          letterSpacing: '0.02em',
        }}
      >
        {label}
      </span>
    </button>
  );
}
