import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { processImageFile, type Bucket } from '../lib/uploadImage';
import { storageUrl } from '../../lib/storage';

type Props = {
  label?: string;
  value: string | null;
  onChange: (path: string | null) => void;
  aspect?: string;      // ej. "16/9", "1/1"
  description?: string;
  bucket?: Bucket;      // destino en modo REST ("products", "brands"...)
};

export default function ImageUploadField({
  label,
  value,
  onChange,
  aspect = '4/3',
  description,
  bucket = 'site',
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    try {
      const img = await processImageFile(f, bucket);
      onChange(img.path);
      toast.success('Imagen cargada');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo cargar.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 600, color: '#B5B3B3' }}>{label}</label>
      )}
      <div
        style={{
          border: '1px dashed #3A3A3A',
          borderRadius: 12,
          padding: 12,
          background: '#161616',
          display: 'flex',
          gap: 14,
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            width: 140,
            aspectRatio: aspect,
            background: '#202020',
            borderRadius: 8,
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: '0 0 auto',
          }}
        >
          {value ? (
            <img src={storageUrl(value)} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : (
            <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#6E6D6D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="9" cy="10" r="2" />
              <path d="M21 16l-5-5-9 9" />
            </svg>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minWidth: 180 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <label
              style={{
                cursor: busy ? 'progress' : 'pointer',
                minHeight: 36,
                padding: '0 12px',
                display: 'inline-flex',
                alignItems: 'center',
                background: 'transparent',
                border: '1px solid #3F3F3F',
                borderRadius: 10,
                color: '#F5F5F5',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {busy ? 'Procesando…' : value ? 'Reemplazar' : 'Elegir imagen'}
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onFile}
                style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange(null)}
                style={{
                  minHeight: 36,
                  padding: '0 12px',
                  background: 'transparent',
                  border: '1px solid rgba(255,107,125,0.35)',
                  borderRadius: 10,
                  color: '#FF6B7D',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Quitar
              </button>
            )}
          </div>
          {description && <span style={{ fontSize: 12, color: '#8F8D8D' }}>{description}</span>}
        </div>
      </div>
    </div>
  );
}
