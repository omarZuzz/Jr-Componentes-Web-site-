import type { ClientCase } from '../../data/cases';

type Props = {
  client: ClientCase;
  selected: boolean;
  onPick: () => void;
};

export default function ClientCard({ client, selected, onPick }: Props) {
  return (
    <button
      type="button"
      className="jr-client box-border flex flex-col items-center justify-center text-white cursor-pointer rounded-u-[16]"
      aria-pressed={selected}
      onClick={onPick}
      style={{
        width: 'calc(344 * var(--u))',
        minWidth: 'min(100%, 240px)',
        minHeight: 'max(110px, calc(148 * var(--u)))',
        padding: 16,
        gap: 'calc(12 * var(--u))',
        border: `1px solid ${
          selected ? 'rgba(210,15,50,0.65)' : '#5b5b5b'
        }`,
        background: selected
          ? 'linear-gradient(200deg, #d20f32 0%, rgba(71,22,35,0.6) 55%, #15181e 100%)'
          : 'linear-gradient(200deg, rgba(210,15,50,0) 13%, rgba(21,24,30,0.92) 61%)',
      }}
    >
      <span className="font-antonio font-bold text-umin-[22/30] leading-[1.1]">
        {client.name}
      </span>
      <span className="font-inter font-medium text-umin-[13/18]">
        {client.sector}
      </span>
    </button>
  );
}
