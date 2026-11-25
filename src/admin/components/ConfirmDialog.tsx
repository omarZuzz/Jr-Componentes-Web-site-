import { useEffect, useRef } from 'react';

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  destructive = false,
  onConfirm,
  onCancel,
}: Props) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="jr-confirm-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        style={{
          background: '#202020',
          border: '1px solid #2F2F2F',
          borderRadius: 16,
          padding: '20px 22px',
          width: 'min(100%, 440px)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <h2 id="jr-confirm-title" style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontSize: 24, color: '#fff' }}>
          {title}
        </h2>
        <p style={{ margin: 0, fontSize: 14, color: '#B5B3B3', lineHeight: 1.45 }}>{description}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              minHeight: 40,
              padding: '0 16px',
              background: 'transparent',
              border: '1px solid #3F3F3F',
              borderRadius: 10,
              color: '#D6D4D4',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            style={{
              minHeight: 40,
              padding: '0 16px',
              background: destructive ? '#D20F32' : '#7DDC93',
              border: 0,
              borderRadius: 10,
              color: destructive ? '#fff' : '#111',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
