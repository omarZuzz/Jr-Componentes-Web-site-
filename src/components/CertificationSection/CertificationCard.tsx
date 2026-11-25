import type { Certification } from '../../data/certifications';

type Props = { cert: Certification };

export default function CertificationCard({ cert }: Props) {
  return (
    <article
      className="jr-cert box-border flex items-center min-h-[200px] rounded-u-[16]"
      style={{
        width: 'min(100%, calc(628 * var(--u)))',
        height: 'calc(240 * var(--u))',
        gap: `calc(${cert.gap} * var(--u))`,
        padding: `calc(20 * var(--u)) calc(24 * var(--u)) calc(20 * var(--u)) calc(${cert.padLeft} * var(--u))`,
        border: '1px solid rgba(210,15,50,0.65)',
        background:
          'linear-gradient(90deg, #15181e 0%, #15181e 55%, rgba(210,15,50,0) 94%)',
      }}
    >
      <img
        className="jr-cert-logo object-contain flex-none"
        src={cert.logo}
        alt={cert.logoAlt}
        style={{
          width: `calc(${cert.logoWidth} * var(--u))`,
          height: `calc(${cert.logoHeight} * var(--u))`,
          filter: cert.logoBrightness ? `brightness(${cert.logoBrightness})` : undefined,
        }}
      />
      <div className="flex-auto min-w-0 flex flex-col gap-u-[8]">
        <div className="font-inter font-bold text-umin-[12/14] text-jr-yellow">
          {cert.eyebrow}
        </div>
        <h3
          className="m-0 font-antonio font-bold text-umin-[22/30] text-white leading-[1.15]"
          style={{ maxWidth: 'calc(280 * var(--u))' }}
        >
          {cert.title}
        </h3>
        <p
          className="m-0 font-inter font-normal text-umin-[12/14] leading-[1.35] text-jr-white"
          style={{ maxWidth: 'calc(350 * var(--u))' }}
        >
          {cert.description}
        </p>
        <div
          className="h-px bg-jr-border mt-u-[4]"
          style={{ maxWidth: 'calc(337 * var(--u))' }}
        />
        <a
          href={cert.link}
          className="flex items-center justify-between min-h-[36px] font-inter font-bold text-umin-[13/16] text-white"
          style={{ maxWidth: 'calc(362 * var(--u))', padding: '0 calc(4 * var(--u))' }}
        >
          Ver alcance
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#f5f5f5"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </a>
      </div>
    </article>
  );
}
