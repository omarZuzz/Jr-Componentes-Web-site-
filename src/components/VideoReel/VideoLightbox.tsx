import { useEffect, useRef } from 'react';
import type { ReelVideo } from '../../data/videos';
import { useScrollLock } from '../../hooks/useScrollLock';

type Props = {
  video: ReelVideo;
  onClose: () => void;
};

export default function VideoLightbox({ video, onClose }: Props) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useScrollLock(true);

  useEffect(() => {
    const prevActive = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab') {
        // Simple focus trap: keep focus inside the dialog
        const root = dialogRef.current;
        if (!root) return;
        const focusables = root.querySelectorAll<HTMLElement>(
          'button, [href], video, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prevActive?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Video ampliado: ${video.title}`}
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.88)', padding: 24 }}
    >
      {/* Cierre clicando el fondo */}
      <button
        type="button"
        aria-label="Cerrar video"
        onClick={onClose}
        tabIndex={-1}
        className="absolute inset-0 bg-transparent border-0 cursor-default"
      />
      <div
        className="relative overflow-hidden rounded-[20px] bg-black"
        style={{
          height: 'min(86vh, 900px)',
          aspectRatio: '9 / 16',
          maxWidth: '100%',
          boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
        }}
      >
        {video.src ? (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <video
            src={video.src}
            poster={video.poster}
            controls
            autoPlay
            playsInline
            className="w-full h-full object-contain block bg-black"
          />
        ) : (
          <img
            src={video.poster}
            alt={video.title}
            className="w-full h-full object-contain block"
          />
        )}
      </div>
      <button
        ref={closeBtnRef}
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute flex items-center justify-center cursor-pointer"
        style={{
          top: 20,
          right: 20,
          width: 48,
          height: 48,
          borderRadius: '50%',
          border: '1px solid #5b5b5b',
          background: '#202020',
        }}
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}
