import type { Ally } from '../../data/allies';

type Props = { ally: Ally };

export default function AllyCard({ ally }: Props) {
  return (
    <article
      className="jr-ally box-border flex flex-col items-center text-center"
      style={{
        flex: '0 0 auto',
        scrollSnapAlign: 'start',
        width: 'max(280px, calc(340 * var(--u)))',
        minHeight: 'max(440px, calc(504 * var(--u)))',
        backgroundColor: '#1a1a1a',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        border: '3px solid #6e6d6d',
        borderRadius: 'calc(16 * var(--u))',
        padding:
          'calc(16 * var(--u)) calc(24 * var(--u)) calc(29 * var(--u))',
      }}
    >
      <div
        className="w-full flex items-center justify-center"
        style={{ height: 'calc(136 * var(--u))' }}
      >
        <img
          src={ally.logo}
          alt={ally.logoAlt}
          className="max-w-full max-h-full object-contain block"
          style={{ width: `calc(${ally.logoWidth} * var(--u))` }}
        />
      </div>
      <h3
        className="m-0 mt-u-[19] font-antonio font-bold text-umin-[22/30] leading-[1.15] text-jr-white"
        style={{
          maxWidth: 'calc(260 * var(--u))',
          minWidth: 'min(100%, 200px)',
        }}
      >
        {ally.title}
      </h3>
      <p
        className="mt-u-[20] m-0 font-inter font-medium text-umin-[12/14] leading-[1.3] text-jr-white"
        style={{
          maxWidth: 'calc(268 * var(--u))',
          minWidth: 'min(100%, 220px)',
        }}
      >
        {ally.description}
      </p>
      <a
        href={ally.href}
        className="mt-auto box-border flex items-center justify-center uppercase font-inter font-black text-umin-[13/18] leading-[1.15] text-white bg-jr-red"
        style={{
          width: 'calc(233 * var(--u))',
          maxWidth: '100%',
          minHeight: 'max(48px, calc(62 * var(--u)))',
          padding: '8px 16px',
          borderRadius: 'calc(16 * var(--u))',
        }}
      >
        {ally.cta}
      </a>
    </article>
  );
}
