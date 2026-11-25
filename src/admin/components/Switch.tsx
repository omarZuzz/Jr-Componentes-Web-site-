import { useId } from 'react';

type Props = {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
};

export default function Switch({ checked, onChange, label, size = 'md', disabled }: Props) {
  const id = useId();
  const w = size === 'sm' ? 32 : 40;
  const h = size === 'sm' ? 18 : 22;
  const knob = size === 'sm' ? 14 : 18;
  const padding = 2;
  const on = checked;
  return (
    <label
      htmlFor={id}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        cursor: disabled ? 'not-allowed' : 'pointer',
        userSelect: 'none',
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={on}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        style={{ position: 'absolute', opacity: 0, width: 1, height: 1, margin: 0, pointerEvents: 'none' }}
      />
      <span
        aria-hidden="true"
        style={{
          width: w,
          height: h,
          borderRadius: 999,
          background: on ? '#7DDC93' : '#3A3A3A',
          position: 'relative',
          transition: 'background-color .15s ease',
          flex: 'none',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: padding,
            left: on ? w - knob - padding : padding,
            width: knob,
            height: knob,
            borderRadius: '50%',
            background: '#fff',
            transition: 'left .15s ease',
            boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
          }}
        />
      </span>
      {label && (
        <span
          style={{
            fontSize: size === 'sm' ? 13 : 14,
            fontWeight: 600,
            color: on ? '#7DDC93' : '#B5B3B3',
          }}
        >
          {label}
        </span>
      )}
    </label>
  );
}
