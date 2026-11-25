// Campos de formulario para el panel. Diseno unificado (bg #161616, borde
// #3A3A3A, foco rojo). Compatibles con react-hook-form via register().

import { forwardRef, useId, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes, type ReactNode } from 'react';

const GREY = '#B5B3B3';
const PINK = '#FF6B7D';

const baseStyle: React.CSSProperties = {
  boxSizing: 'border-box',
  width: '100%',
  minHeight: 44,
  padding: '0 14px',
  background: '#161616',
  border: '1px solid #3A3A3A',
  borderRadius: 10,
  color: '#F5F5F5',
  fontFamily: 'Inter, sans-serif',
  fontSize: 14,
  outline: 'none',
};

type WrapProps = {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
};

export function FieldWrap({ label, hint, error, required, children }: WrapProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 600, color: GREY }}>
          {label}
          {required && <span style={{ color: PINK, marginLeft: 4 }}>*</span>}
        </label>
      )}
      {children}
      {hint && !error && <span style={{ fontSize: 12, color: '#8F8D8D' }}>{hint}</span>}
      {error && (
        <span role="alert" style={{ fontSize: 12, color: PINK }}>
          {error}
        </span>
      )}
      <style>{`
        .jr-adm-in::placeholder { color: #8F8D8D; }
        .jr-adm-in:focus { border-color: #D20F32 !important; }
      `}</style>
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  error?: string;
  requiredMark?: boolean;
};
export const TextField = forwardRef<HTMLInputElement, InputProps>(function TextField(
  { label, hint, error, requiredMark, style, ...rest },
  ref,
) {
  const id = useId();
  return (
    <FieldWrap label={label} hint={hint} error={error} required={requiredMark}>
      <input
        ref={ref}
        id={id}
        className="jr-adm-in"
        style={{
          ...baseStyle,
          borderColor: error ? PINK : baseStyle.border as string,
          ...style,
        }}
        {...rest}
      />
    </FieldWrap>
  );
});

type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  hint?: string;
  error?: string;
  requiredMark?: boolean;
  counter?: { current: number; max: number };
};
export const TextArea = forwardRef<HTMLTextAreaElement, AreaProps>(function TextArea(
  { label, hint, error, requiredMark, counter, style, ...rest },
  ref,
) {
  const id = useId();
  return (
    <FieldWrap label={label} hint={hint} error={error} required={requiredMark}>
      <textarea
        ref={ref}
        id={id}
        className="jr-adm-in"
        style={{
          ...baseStyle,
          padding: '10px 14px',
          minHeight: 88,
          resize: 'vertical',
          ...style,
        }}
        {...rest}
      />
      {counter && (
        <span style={{ fontSize: 11, color: counter.current > counter.max ? PINK : '#8F8D8D', alignSelf: 'flex-end' }}>
          {counter.current} / {counter.max}
        </span>
      )}
    </FieldWrap>
  );
});

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: string;
  error?: string;
  requiredMark?: boolean;
};
export const SelectField = forwardRef<HTMLSelectElement, SelectProps>(function SelectField(
  { label, hint, error, requiredMark, style, children, ...rest },
  ref,
) {
  const id = useId();
  return (
    <FieldWrap label={label} hint={hint} error={error} required={requiredMark}>
      <select
        ref={ref}
        id={id}
        className="jr-adm-in"
        style={{ ...baseStyle, ...style }}
        {...rest}
      >
        {children}
      </select>
    </FieldWrap>
  );
});
