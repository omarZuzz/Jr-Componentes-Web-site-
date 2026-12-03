import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { adminHero } from '../../../lib/api/hero';
import { queryClient } from '../../../lib/queryClient';
import type { HeroSlideRow } from '../../../types/database';
import PageHeader, { btnRed, btnGhost } from '../../components/PageHeader';
import Drawer from '../../components/Drawer';
import ConfirmDialog from '../../components/ConfirmDialog';
import Switch from '../../components/Switch';
import ImageUploadField from '../../components/ImageUploadField';
import { TextField } from '../../components/Field';
import { useAdmin } from '../../auth/AdminProvider';
import { storageUrl } from '../../../lib/storage';

const schema = z.object({
  image_path: z.string().min(1, 'Sube una imagen'),
  title: z.string().optional().or(z.literal('')),
  tagline: z.string().optional().or(z.literal('')),
  cta_label: z.string().optional().or(z.literal('')),
  published: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

export default function HeroPage() {
  const { session } = useAdmin();
  const isAdmin = session?.user.role === 'admin';
  const [tick, setTick] = useState(0);
  const refresh = () => {
    setTick((t) => t + 1);
    queryClient.invalidateQueries({ queryKey: ['hero'] });
  };
  const [rows, setRows] = useState<HeroSlideRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await adminHero.list();
        if (cancelled) return;
        setRows([...list].sort((a, b) => a.sort_order - b.sort_order));
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : 'Error al cargar hero');
      }
    })();
    return () => { cancelled = true; };
  }, [tick]);

  const [editing, setEditing] = useState<HeroSlideRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<HeroSlideRow | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const ids = rows.map((r) => r.id);
    const o = ids.indexOf(String(active.id));
    const n = ids.indexOf(String(over.id));
    try {
      await adminHero.reorder(arrayMove(ids, o, n));
      refresh();
      toast.success('Orden actualizado');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo reordenar');
    }
  }

  async function save(v: FormValues) {
    const now = new Date().toISOString();
    try {
      if (creating) {
        const last = rows.length > 0 ? rows[rows.length - 1].sort_order : 0;
        await adminHero.create({
          image_path: v.image_path,
          title: v.title || null, tagline: v.tagline || null, cta_label: v.cta_label || null,
          published: v.published,
          sort_order: last + 10, created_at: now, updated_at: now,
        });
        toast.success('Slide creado');
      } else if (editing) {
        await adminHero.update(editing.id, {
          image_path: v.image_path,
          title: v.title || null, tagline: v.tagline || null, cta_label: v.cta_label || null,
          published: v.published,
          updated_at: now,
        });
        toast.success('Slide actualizado');
      }
      setEditing(null); setCreating(false); refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        breadcrumb={[{ label: 'Contenido', children: 'Contenido' }, { label: 'Hero y banners', children: 'Hero y banners' }]}
        title="Hero y banners"
        description="Diapositivas del hero principal de la landing. Tamaño recomendado 1920×900."
        actions={<button type="button" style={btnRed} onClick={() => { setCreating(true); setEditing(null); }}>+ Nueva diapositiva</button>}
      />

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={rows.map((r) => r.id)} strategy={rectSortingStrategy}>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 16 }}>
            {rows.map((r, i) => (
              <HeroCard
                key={r.id}
                row={r}
                index={i}
                onEdit={() => { setEditing(r); setCreating(false); }}
                onDelete={isAdmin ? () => setToDelete(r) : undefined}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      {(creating || editing) && (
        <HeroForm
          key={editing?.id ?? 'new'}
          initial={editing}
          onCancel={() => { setCreating(false); setEditing(null); }}
          onSave={save}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        destructive
        title="Eliminar diapositiva"
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await adminHero.remove(toDelete.id);
            toast.success('Diapositiva eliminada');
            setToDelete(null);
            refresh();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'No se pudo eliminar');
          }
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

function HeroCard({ row, index, onEdit, onDelete }: { row: HeroSlideRow; index: number; onEdit: () => void; onDelete?: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: row.id });
  return (
    <li
      ref={setNodeRef}
      style={{
        background: '#202020', border: '1px solid #2F2F2F', borderRadius: 14,
        padding: 14, display: 'flex', flexDirection: 'column', gap: 10,
        opacity: isDragging ? 0.6 : (row.published ? 1 : 0.8),
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" {...attributes} {...listeners} aria-label="Reordenar" style={{ width: 28, height: 28, border: 0, background: 'transparent', color: '#6E6D6D', cursor: 'grab' }}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="#6E6D6D">
              <circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" />
              <circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" />
              <circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" />
            </svg>
          </button>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', color: '#A3A1A1' }}>
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: row.published ? '#7DDC93' : '#FFD230' }}>
          {row.published ? 'PUBLICADO' : 'BORRADOR'}
        </span>
      </div>
      <div style={{ background: '#161616', borderRadius: 10, overflow: 'hidden', aspectRatio: '1920/900' }}>
        <img src={row.image_path.startsWith('data:') || row.image_path.startsWith('http') || row.image_path.startsWith('/') ? row.image_path : storageUrl(row.image_path)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {row.title && <h3 style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontSize: 20, color: '#fff' }}>{row.title}</h3>}
        {row.tagline && <p style={{ margin: 0, fontSize: 13, color: '#D6D4D4' }}>{row.tagline}</p>}
        {row.cta_label && <span style={{ fontSize: 12, color: '#FF6B7D', fontWeight: 600 }}>→ {row.cta_label}</span>}
        {!row.title && !row.tagline && !row.cta_label && (
          <span style={{ fontSize: 12, color: '#8F8D8D' }}>Sin textos (el texto viene dentro de la imagen).</span>
        )}
      </div>
      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button type="button" onClick={onEdit} style={{ ...btnGhost, minHeight: 32, fontSize: 12 }}>Editar</button>
        {onDelete && (
          <button type="button" onClick={onDelete} style={{ ...btnGhost, minHeight: 32, fontSize: 12, color: '#FF6B7D', borderColor: 'rgba(255,107,125,0.35)' }}>Eliminar</button>
        )}
      </div>
    </li>
  );
}

function HeroForm({ initial, onCancel, onSave }: {
  initial: HeroSlideRow | null;
  onCancel: () => void;
  onSave: (v: FormValues) => void;
}) {
  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial ? {
      image_path: initial.image_path,
      title: initial.title ?? '', tagline: initial.tagline ?? '', cta_label: initial.cta_label ?? '',
      published: initial.published,
    } : { image_path: '', title: '', tagline: '', cta_label: '', published: true },
  });
  return (
    <Drawer
      open
      onClose={onCancel}
      title={initial ? 'Editar diapositiva' : 'Nueva diapositiva'}
      description="La imagen es obligatoria. Los textos son opcionales (si ya vienen en la imagen, déjalos vacíos)."
      footer={
        <>
          <button type="button" onClick={onCancel} style={{ padding: '0 14px', height: 40, border: '1px solid #3F3F3F', borderRadius: 10, background: 'transparent', color: '#D6D4D4', cursor: 'pointer' }}>Cancelar</button>
          <button type="submit" form="hero-form" style={{ ...btnRed, height: 40, padding: '0 14px' }}>Guardar</button>
        </>
      }
    >
      <form id="hero-form" onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Controller control={control} name="image_path" render={({ field, fieldState }) => (
          <div>
            <ImageUploadField label="Imagen 1920×900" aspect="1920/900" value={field.value || null} onChange={(v) => field.onChange(v ?? '')} description="JPG o WebP, idealmente 1920×900." />
            {fieldState.error && <span role="alert" style={{ fontSize: 12, color: '#FF6B7D' }}>{fieldState.error.message}</span>}
          </div>
        )} />
        <TextField label="Título" {...register('title')} />
        <TextField label="Frase" {...register('tagline')} />
        <TextField label="Texto del botón" error={errors.cta_label?.message} {...register('cta_label')} />
        <Controller control={control} name="published" render={({ field }) => (
          <Switch checked={field.value} onChange={field.onChange} label={field.value ? 'Publicado' : 'Borrador'} />
        )} />
      </form>
    </Drawer>
  );
}
