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
import { adminAllies } from '../../../lib/api/allies';
import { storageUrl } from '../../../lib/storage';
import type { AllyRow } from '../../../types/database';
import PageHeader, { btnRed, btnGhost } from '../../components/PageHeader';
import Drawer from '../../components/Drawer';
import ConfirmDialog from '../../components/ConfirmDialog';
import Switch from '../../components/Switch';
import ImageUploadField from '../../components/ImageUploadField';
import { TextField, TextArea } from '../../components/Field';
import { useAdmin } from '../../auth/AdminProvider';

const schema = z.object({
  name: z.string().min(2, 'Mínimo 2 caracteres'),
  title: z.string().min(2, 'Mínimo 2 caracteres'),
  description: z.string().optional().or(z.literal('')),
  cta_label: z.string().optional().or(z.literal('')),
  cta_url: z.string().url('URL inválida').optional().or(z.literal('')),
  logo_path: z.string().nullable(),
  published: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

export default function AliadosPage() {
  const { session } = useAdmin();
  const isAdmin = session?.user.role === 'admin';
  const [rows, setRows] = useState<AllyRow[]>([]);
  const refresh = async () => {
    try {
      const list = await adminAllies.list();
      setRows(list.sort((a, b) => a.sort_order - b.sort_order));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  useEffect(() => { void refresh(); }, []);

  const [editing, setEditing] = useState<AllyRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<AllyRow | null>(null);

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
      await adminAllies.reorder(arrayMove(ids, o, n));
      await refresh();
      toast.success('Orden actualizado');
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  async function save(v: FormValues) {
    const now = new Date().toISOString();
    try {
      if (creating) {
        const last = rows.length > 0 ? rows[rows.length - 1].sort_order : 0;
        await adminAllies.create({
          name: v.name, title: v.title, description: v.description || null,
          cta_label: v.cta_label || null, cta_url: v.cta_url || null,
          logo_path: v.logo_path, published: v.published,
          sort_order: last + 10, created_at: now, updated_at: now,
        });
        toast.success('Aliado creado');
      } else if (editing) {
        await adminAllies.update(editing.id, {
          name: v.name, title: v.title, description: v.description || null,
          cta_label: v.cta_label || null, cta_url: v.cta_url || null,
          logo_path: v.logo_path, published: v.published,
          updated_at: now,
        });
        toast.success('Aliado actualizado');
      }
      setCreating(false); setEditing(null); await refresh();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        breadcrumb={[{ label: 'Contenido', children: 'Contenido' }, { label: 'Aliados', children: 'Aliados' }]}
        title="Aliados estratégicos"
        description="Tarjetas del carrusel “Nuestros aliados”. El orden aquí es el orden en la landing."
        actions={<button type="button" style={btnRed} onClick={() => { setCreating(true); setEditing(null); }}>+ Nuevo aliado</button>}
      />

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={rows.map((r) => r.id)} strategy={rectSortingStrategy}>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 16 }}>
            {rows.map((r) => (
              <AllyCardAdmin
                key={r.id}
                row={r}
                onEdit={() => { setEditing(r); setCreating(false); }}
                onDelete={isAdmin ? () => setToDelete(r) : undefined}
              />
            ))}
            <li>
              <button type="button" onClick={() => { setCreating(true); setEditing(null); }} style={{
                minHeight: 240, width: '100%', border: '1px dashed #3A3A3A', background: '#161616',
                borderRadius: 14, color: '#A3A1A1', cursor: 'pointer', fontSize: 14, fontWeight: 600,
              }}>+ Nuevo aliado</button>
            </li>
          </ul>
        </SortableContext>
      </DndContext>

      {(creating || editing) && (
        <AllyForm
          key={editing?.id ?? 'new'}
          initial={editing}
          onCancel={() => { setCreating(false); setEditing(null); }}
          onSave={save}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        destructive
        title={`Eliminar aliado "${toDelete?.name ?? ''}"`}
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await adminAllies.remove(toDelete.id);
            toast.success('Aliado eliminado');
            setToDelete(null);
            await refresh();
          } catch (err) {
            toast.error((err as Error).message);
          }
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

function AllyCardAdmin({ row, onEdit, onDelete }: { row: AllyRow; onEdit: () => void; onDelete?: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: row.id });
  return (
    <li
      ref={setNodeRef}
      style={{
        background: '#202020', border: '1px solid #2F2F2F', borderRadius: 14,
        padding: 18, display: 'flex', flexDirection: 'column', gap: 10,
        opacity: isDragging ? 0.6 : (row.published ? 1 : 0.8),
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button type="button" {...attributes} {...listeners} aria-label="Reordenar" style={{ width: 28, height: 28, border: 0, background: 'transparent', color: '#6E6D6D', cursor: 'grab' }}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="#6E6D6D">
            <circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" />
            <circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" />
            <circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" />
          </svg>
        </button>
        <span style={{ fontSize: 11, fontWeight: 700, color: row.published ? '#7DDC93' : '#FFD230', letterSpacing: '0.04em' }}>
          {row.published ? 'PUBLICADO' : 'BORRADOR'}
        </span>
      </div>
      <div style={{ height: 70, background: '#161616', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8 }}>
        {row.logo_path ? (
          <img src={storageUrl(row.logo_path)} alt={row.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
        ) : (
          <span style={{ fontSize: 12, color: '#6E6D6D' }}>Sin logo</span>
        )}
      </div>
      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#F5F5F5' }}>{row.title}</h3>
      {row.description && (
        <p style={{ margin: 0, fontSize: 12, color: '#A3A1A1', lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {row.description}
        </p>
      )}
      {row.cta_label && (
        <span style={{ fontSize: 12, color: '#FF6B7D', fontWeight: 600 }}>→ {row.cta_label}</span>
      )}
      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button type="button" onClick={onEdit} style={{ ...btnGhost, minHeight: 32, fontSize: 12 }}>Editar</button>
        {onDelete && (
          <button type="button" onClick={onDelete} style={{ ...btnGhost, minHeight: 32, fontSize: 12, color: '#FF6B7D', borderColor: 'rgba(255,107,125,0.35)' }}>Eliminar</button>
        )}
      </div>
    </li>
  );
}

function AllyForm({ initial, onSave, onCancel }: {
  initial: AllyRow | null;
  onSave: (v: FormValues) => void;
  onCancel: () => void;
}) {
  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial ? {
      name: initial.name, title: initial.title,
      description: initial.description ?? '',
      cta_label: initial.cta_label ?? '',
      cta_url: initial.cta_url ?? '',
      logo_path: initial.logo_path,
      published: initial.published,
    } : { name: '', title: '', description: '', cta_label: '', cta_url: '', logo_path: null, published: true },
  });
  return (
    <Drawer
      open
      onClose={onCancel}
      title={initial ? `Editar “${initial.title}”` : 'Nuevo aliado'}
      footer={
        <>
          <button type="button" onClick={onCancel} style={{ padding: '0 14px', height: 40, border: '1px solid #3F3F3F', borderRadius: 10, background: 'transparent', color: '#D6D4D4', cursor: 'pointer' }}>Cancelar</button>
          <button type="submit" form="ally-form" style={{ ...btnRed, height: 40, padding: '0 14px' }}>Guardar</button>
        </>
      }
    >
      <form id="ally-form" onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <TextField label="Nombre interno" requiredMark hint="No se muestra; solo para el panel" error={errors.name?.message} {...register('name')} />
        <Controller control={control} name="logo_path" render={({ field }) => (
          <ImageUploadField label="Logo" aspect="2/1" value={field.value} onChange={field.onChange} description="PNG transparente con buen contraste sobre fondo oscuro." />
        )} />
        <TextField label="Título visible" requiredMark error={errors.title?.message} {...register('title')} />
        <TextArea label="Descripción" {...register('description')} />
        <TextField label="Texto del botón" placeholder="Ver potencia RAD" {...register('cta_label')} />
        <TextField label="URL del botón" error={errors.cta_url?.message} {...register('cta_url')} />
        <Controller control={control} name="published" render={({ field }) => (
          <Switch checked={field.value} onChange={field.onChange} label={field.value ? 'Publicado' : 'Borrador'} />
        )} />
      </form>
    </Drawer>
  );
}
