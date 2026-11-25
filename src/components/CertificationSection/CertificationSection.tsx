import { CERTIFICATIONS } from '../../data/certifications';
import CertificationCard from './CertificationCard';

export default function CertificationSection() {
  return (
    <section
      className="jr-resp relative bg-jr-bg bg-cover bg-center overflow-hidden px-4"
      aria-labelledby="respaldo-title"
      style={{
        padding: 'calc(40 * var(--u)) 16px calc(90 * var(--u))',
      }}
    >
      {/* Degradado superior */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-0"
        style={{
          height: '65%',
          background:
            'linear-gradient(180deg, #202020 0%, rgba(32,32,32,0) 100%)',
        }}
      />
      {/* Degradado inferior */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 -bottom-px"
        style={{
          height: '18%',
          background:
            'linear-gradient(180deg, rgba(32,32,32,0) 0%, #202020 100%)',
        }}
      />

      <div
        className="jr-resp-row relative mx-auto flex flex-wrap items-start justify-between max-w-container"
        style={{ gap: '40px 0' }}
      >
        {/* Columna izquierda: persona + recuadro */}
        <div
          className="jr-persona jr-resp-col relative flex-none"
          style={{
            width: 'min(100%, calc(704 * var(--u)))',
            aspectRatio: '704 / 802',
            marginLeft: 'calc(-15 * var(--u))',
          }}
        >
          <img
            src="/assets/persona.png"
            alt="Técnico de JR Componentes con una llave B-RAD Xtreme"
            className="absolute inset-0 w-full h-full object-contain block"
          />
          {/* Recuadro rojo +25 */}
          <div
            className="absolute flex flex-col items-center justify-center text-white text-center"
            style={{
              left: '60.4%',
              top: '18%',
              width: '34.5%',
              height: '40.5%',
              background: '#d20f32',
              borderRadius: '1.4cqw',
              gap: '1.2cqw',
            }}
          >
            <div
              className="font-anton leading-none"
              style={{ fontSize: '16cqw' }}
            >
              +25
            </div>
            <div
              className="font-inter font-bold leading-[1.05]"
              style={{ fontSize: '3.27cqw' }}
            >
              AÑOS DE
              <br />
              EXPERIENCIA
            </div>
          </div>
          {/* Frase sobre la tarjeta blanca */}
          <p
            className="absolute m-0 font-inter font-bold leading-[1.2] text-center"
            style={{
              left: '60.9%',
              top: '62.8%',
              width: '34.7%',
              fontSize: 'max(11px, 2.84cqw)',
              color: '#5b5b5b',
            }}
          >
            Aliados técnicos para minería e industria, con foco en seguridad,
            confiabilidad y continuidad operacional.
          </p>
          {/* Botón CONTÁCTANOS */}
          <a
            href="#form-title"
            className="absolute flex items-center justify-center font-antonio font-bold text-white"
            style={{
              left: '59.2%',
              top: '84%',
              width: '37.9%',
              height: '9%',
              background: '#d20f32',
              fontSize: 'max(16px, 4.4cqw)',
              letterSpacing: '0.03em',
              borderRadius: '2.3cqw',
            }}
          >
            CONTÁCTANOS
          </a>
        </div>

        {/* Columna derecha: título + subtítulo + 2 tarjetas */}
        <div
          className="jr-resp-col flex flex-col items-center min-w-0"
          style={{
            width: 'calc(686 * var(--u))',
            paddingTop: 'calc(23 * var(--u))',
          }}
        >
          <div
            className="flex items-center justify-center"
            style={{ minHeight: 'calc(182 * var(--u))' }}
          >
            <h2
              id="respaldo-title"
              className="m-0 font-antonio font-bold text-umin-[30/46] leading-[1.05] text-white text-center"
            >
              RESPALDO Y CERTIFICACIÓN
              <br />
              TÉCNICA COMPROBABLE.
            </h2>
          </div>
          <p
            className="mt-u-[15] m-0 font-inter font-medium text-umin-[14/18] leading-[1.4] text-white text-center"
            style={{ maxWidth: 'calc(560 * var(--u))' }}
          >
            Certificaciones, autorizaciones y experiencia para compras técnicas
            sin incertidumbre.
          </p>

          <div
            className="mt-u-[33] w-full flex flex-col items-center gap-u-[18]"
          >
            {CERTIFICATIONS.map((cert) => (
              <CertificationCard key={cert.id} cert={cert} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
