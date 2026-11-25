import { useRef, useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'sonner';
import { adminProductPhotos } from '../../../lib/api/products';
import { processImageFile } from '../../lib/uploadImage';
import type { ProductPhotoRow } from '../../../types/database';
import { DATA_SOURCE } from '../../../lib/dataSource';

type Props = {
  productId: string;
  productName: string;
};

export default function PhotoManager({ productId, productName }: Props) {
  const [tick, setTick] = useState(0);
  const photos = adminProductPhotos.listFor(productId);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = () => setTick((t) => t + 1);
  void tick;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function addFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        try {
          const img = await processImageFile(file);
          const hasAny = adminProductPhotos.listFor(productId).length > 0;
          adminProductPhotos.create({
            product_id: productId,
            path: img.dataUrl, // en supabase sera la ruta del bucket
            alt: `${productName} — foto`,
            sort_order: adminProductPhotos.listFor(productId).length * 10,
            is_main: !hasAny,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        } catch (err) {
          toast.error(err instanceof Error ? err.message : 'No se pudo cargar la imagen.');
        }
      }
      toast.success('Fotos agregadas');
      refresh();
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const ids = photos.map((p) => p.id);
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    adminProductPhotos.reorder(productId, arrayMove(ids, oldIndex, newIndex));
    refresh();
  }

  function remove(ph: ProductPhotoRow) {
    adminProductPhotos.remove(ph.id);
    // Si borro la principal, promueve la primera restante.
    if (ph.is_main) {
      const rest = adminProductPhotos.listFor(productId);
      if (rest[0]) adminProductPhotos.setMain(productId, rest[0].id);
    }
    refresh();
  }

  function setMain(ph: ProductPhotoRow) {
    adminProductPhotos.setMain(productId, ph.id);
    refresh();
  }

  function updateAlt(ph: ProductPhotoRow, alt: string) {
    adminProductPhotos.update(ph.id, { alt });
    refresh();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Drop zone */}
      <label
        htmlFor="jr-photo-input"
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        style={{
          cursor: busy ? 'progress' : 'pointer',
          border: `1px dashed ${dragOver ? '#D20F32' : '#3A3A3A'}`,
          borderRadius: 14,
          padding: '28px 18px',
          textAlign: 'center',
          color: '#B5B3B3',
          background: dragOver ? 'rgba(210,15,50,0.08)' : '#161616',
          fontSize: 14,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#8F8D8D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4M8 8l4-4 4 4" />
          <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
        <strong style={{ color: '#F5F5F5' }}>Arrastra fotos aquí</strong>
        <span>o haz clic para elegir. Se redimensionan a 1920 px WebP calidad 0,82.</span>
        {DATA_SOURCE === 'mock' && (
          <span style={{ fontSize: 12, color: '#FFD230' }}>
            En modo demo las imágenes se guardan en el navegador (localStorage).
          </span>
        )}
        <input
          ref={fileRef}
          id="jr-photo-input"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          style={{ position: 'absolute', opacity: 0, width: 1, height: 1, pointerEvents: 'none' }}
          onChange={(e) => addFiles(e.target.files)}
        />
      </label>

      {/* Galería */}
      {photos.length === 0 ? (
        <p style={{ margin: 0, color: '#8F8D8D', fontSize: 14 }}>Todavía no hay fotos cargadas.</p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={photos.map((p) => p.id)} strategy={rectSortingStrategy}>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
                gap: 14,
              }}
            >
              {photos.map((ph) => (
                <PhotoCard
                  key={ph.id}
                  photo={ph}
                  onRemove={() => remove(ph)}
                  onMain={() => setMain(ph)}
                  onAlt={(alt) => updateAlt(ph, alt)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

function PhotoCard({
  photo,
  onRemove,
  onMain,
  onAlt,
}: {
  photo: ProductPhotoRow;
  onRemove: () => void;
  onMain: () => void;
  onAlt: (alt: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: photo.id });
  const style: React.CSSProperties = {
    background: '#262626',
    border: photo.is_main ? '2px solid #D20F32' : '1px solid #2F2F2F',
    borderRadius: 12,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    padding: 10,
    opacity: isDragging ? 0.6 : 1,
    transform: CSS.Transform.toString(transform),
    transition,
  };
  return (
    <li style={style} ref={setNodeRef}>
      <div style={{ position: 'relative' }}>
        <img
          src={photo.path}
          alt={photo.alt ?? ''}
          style={{ width: '100%', aspectRatio: '1', objectFit: 'contain', background: '#161616', borderRadius: 8 }}
        />
        <button
          type="button"
          aria-label="Arrastrar para reordenar"
          {...attributes}
          {...listeners}
          style={{
            position: 'absolute',
            top: 6,
            left: 6,
            width: 30,
            height: 30,
            borderRadius: 6,
            border: 0,
            background: 'rgba(0,0,0,0.55)',
            color: '#fff',
            cursor: 'grab',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="#fff">
            <circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" />
            <circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" />
            <circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" />
          </svg>
        </button>
        {photo.is_main && (
          <span
            style={{
              position: 'absolute',
              top: 6,
              right: 6,
              padding: '2px 8px',
              borderRadius: 999,
              background: '#D20F32',
              color: '#fff',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            Principal
          </span>
        )}
      </div>
      <input
        type="text"
        value={photo.alt ?? ''}
        placeholder="Texto alternativo (describe la foto)"
        onChange={(e) => onAlt(e.target.value)}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          background: '#161616',
          border: '1px solid #3A3A3A',
          borderRadius: 8,
          color: '#F5F5F5',
          fontFamily: 'Inter, sans-serif',
          fontSize: 12,
          padding: '6px 10px',
        }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
        {!photo.is_main && (
          <button
            type="button"
            onClick={onMain}
            style={{
              fontSize: 12,
              fontWeight: 600,
              background: 'transparent',
              border: '1px solid #3F3F3F',
              borderRadius: 8,
              color: '#D6D4D4',
              padding: '4px 10px',
              cursor: 'pointer',
            }}
          >
            Marcar principal
          </button>
        )}
        <button
          type="button"
          onClick={onRemove}
          style={{
            marginLeft: 'auto',
            fontSize: 12,
            fontWeight: 600,
            background: 'transparent',
            border: '1px solid rgba(255,107,125,0.35)',
            borderRadius: 8,
            color: '#FF6B7D',
            padding: '4px 10px',
            cursor: 'pointer',
          }}
        >
          Eliminar
        </button>
      </div>
    </li>
  );
}
