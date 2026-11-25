// Editor enriquecido minimo: 4 botones (B, I, lista, enlace). Trabaja sobre
// contentEditable y entrega HTML saneado al onChange.

import { useCallback, useEffect, useRef } from 'react';
import { sanitizeHtml } from '../lib/sanitize';

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  label?: string;
};

const GREY = '#B5B3B3';

export default function RichTextEditor({ value, onChange, placeholder, label }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const lastValue = useRef(value);

  // Sincroniza el DOM cuando cambia `value` desde fuera (p. ej. al cargar).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (value !== lastValue.current && el.innerHTML !== value) {
      el.innerHTML = value || '';
      lastValue.current = value;
    }
  }, [value]);

  const emit = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const clean = sanitizeHtml(el.innerHTML);
    lastValue.current = clean;
    onChange(clean);
  }, [onChange]);

  const run = (cmd: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    emit();
  };

  const addLink = () => {
    const url = window.prompt('URL del enlace (https://...)');
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      window.alert('El enlace debe empezar con http:// o https://');
      return;
    }
    run('createLink', url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 600, color: GREY }}>{label}</label>
      )}
      <div
        style={{
          border: '1px solid #3A3A3A',
          borderRadius: 10,
          overflow: 'hidden',
          background: '#161616',
        }}
      >
        <div
          role="toolbar"
          aria-label="Formato"
          style={{
            display: 'flex',
            gap: 2,
            padding: 6,
            borderBottom: '1px solid #2F2F2F',
            background: '#1A1A1A',
          }}
        >
          <TB onClick={() => run('bold')} title="Negrita (Ctrl+B)"><strong>B</strong></TB>
          <TB onClick={() => run('italic')} title="Cursiva (Ctrl+I)"><em>I</em></TB>
          <TB onClick={() => run('insertUnorderedList')} title="Lista">• —</TB>
          <TB onClick={addLink} title="Enlace">
            <span aria-hidden="true">🔗</span>
          </TB>
        </div>
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          onInput={emit}
          onBlur={emit}
          aria-label={label ?? 'Editor de texto'}
          data-placeholder={placeholder}
          style={{
            minHeight: 140,
            padding: '12px 14px',
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            color: '#F5F5F5',
            outline: 'none',
            lineHeight: 1.55,
          }}
        />
      </div>
      <style>{`
        [contenteditable][data-placeholder]:empty::before {
          content: attr(data-placeholder);
          color: #6E6D6D;
          pointer-events: none;
        }
        [contenteditable] a { color: #FF6B7D; text-decoration: underline; }
        [contenteditable] ul { padding-left: 1.4em; margin: 0.4em 0; }
        [contenteditable] p { margin: 0.4em 0; }
      `}</style>
    </div>
  );
}

function TB({ children, onClick, title }: { children: React.ReactNode; onClick: () => void; title: string }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      title={title}
      aria-label={title}
      style={{
        minWidth: 34,
        height: 30,
        padding: '0 8px',
        background: 'transparent',
        border: '1px solid transparent',
        borderRadius: 6,
        color: '#D6D4D4',
        fontFamily: 'Inter, sans-serif',
        fontSize: 13,
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}
