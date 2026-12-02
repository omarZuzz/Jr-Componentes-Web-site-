import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { adminVideos } from '../../../lib/api/videos';
import { storageUrl } from '../../../lib/storage';
import type { VideoRow } from '../../../types/database';
import PageHeader, { btnRed, btnGhost } from '../../components/PageHeader';
import Drawer from '../../components/Drawer';
import ConfirmDialog from '../../components/ConfirmDialog';
import Switch from '../../components/Switch';
import ImageUploadField from '../../components/ImageUploadField';
import { TextField } from '../../components/Field';
import { useAdmin } from '../../auth/AdminProvider';

const schema = z.object({
  title: z.string().min(2, 'Mínimo 2 caracteres'),
  poster_path: z.string().nullable(),
  video_url: z.string().url('URL inválida').optional().or(z.literal('')),
  published: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

const SLOT_LABEL = ['Centro', 'Izquierda', 'Derecha'];

export default function VideosPage() {
  const { session } = useAdmin();
  const isAdmin = session?.user.role === 'admin';
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);
  const [rows, setRows] = useState<VideoRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await adminVideos.list();
        if (cancelled) return;
        setRows([...list].sort((a, b) => a.sort_order - b.sort_order));
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : 'Error al cargar videos');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [tick]);

  const [editing, setEditing] = useState<VideoRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<VideoRow | null>(null);

  async function save(v: FormValues) {
    const now = new Date().toISOString();
    const url = v.video_url?.trim() || null;
    try {
      if (creating) {
        const last = rows.length > 0 ? rows[rows.length - 1].sort_order : 0;
        await adminVideos.create({
          title: v.title, poster_path: v.poster_path,
          video_path: null, video_url: url,
          published: v.published && !!url,
          sort_order: last + 10, created_at: now, updated_at: now,
        });
        toast.success('Video creado');
      } else if (editing) {
        await adminVideos.update(editing.id, {
          title: v.title, poster_path: v.poster_path,
          video_url: url, published: v.published && !!url,
          updated_at: now,
        });
        toast.success('Video actualizado');
      }
      setEditing(null); setCreating(false); refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        breadcrumb={[{ label: 'Contenido', children: 'Contenido' }, { label: 'Videos', children: 'Videos' }]}
        title="Videos del carrete"
        description="Carrete “Potencia calibrada en acción”. El orden define la posición: el primero va al centro."
        actions={<button type="button" style={btnRed} onClick={() => { setCreating(true); setEditing(null); }}>+ Nuevo video</button>}
      />

      {loading && (
        <p style={{ margin: 0, color: '#A3A1A1' }}>Cargando videos…</p>
      )}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 16 }}>
        {rows.map((r, i) => (
          <li key={r.id} style={{ background: '#202020', border: '1px solid #2F2F2F', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, opacity: r.published ? 1 : 0.8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', color: '#A3A1A1' }}>
                POSICIÓN · {SLOT_LABEL[i] ?? `#${i + 1}`}
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: r.published ? '#7DDC93' : '#FFD230' }}>
                {r.published ? 'PUBLICADO' : 'BORRADOR'}
              </span>
            </div>
            <div style={{ background: '#161616', borderRadius: 10, overflow: 'hidden', aspectRatio: '3/5' }}>
              {r.poster_path ? (
                <img src={storageUrl(r.poster_path)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6E6D6D', fontSize: 12 }}>
                  Sin póster
                </div>
              )}
            </div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#fff' }}>{r.title}</h3>
            {(!r.video_url && !r.video_path) || r.video_url === 'about:blank' ? (
              <p style={{ margin: 0, fontSize: 12, color: '#FFD230' }}>
                Falta el enlace del video (.mp4 o YouTube/Vimeo).
              </p>
            ) : (
              <p style={{ margin: 0, fontSize: 12, color: '#8F8D8D', wordBreak: 'break-all' }}>{r.video_url}</p>
            )}
            <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" onClick={() => { setEditing(r); setCreating(false); }} style={{ ...btnGhost, minHeight: 32, fontSize: 12 }}>Editar</button>
              {isAdmin && (
                <button type="button" onClick={() => setToDelete(r)} style={{ ...btnGhost, minHeight: 32, fontSize: 12, color: '#FF6B7D', borderColor: 'rgba(255,107,125,0.35)' }}>Eliminar</button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {(creating || editing) && (
        <VideoForm
          key={editing?.id ?? 'new'}
          initial={editing}
          onCancel={() => { setCreating(false); setEditing(null); }}
          onSave={save}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        destructive
        title={`Eliminar video "${toDelete?.title ?? ''}"`}
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await adminVideos.remove(toDelete.id);
            toast.success('Video eliminado');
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

function VideoForm({ initial, onCancel, onSave }: {
  initial: VideoRow | null;
  onCancel: () => void;
  onSave: (v: FormValues) => void;
}) {
  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial ? {
      title: initial.title,
      poster_path: initial.poster_path,
      video_url: initial.video_url && initial.video_url !== 'about:blank' ? initial.video_url : '',
      published: initial.published,
    } : { title: '', poster_path: null, video_url: '', published: false },
  });
  return (
    <Drawer
      open
      onClose={onCancel}
      title={initial ? `Editar “${initial.title}”` : 'Nuevo video'}
      description="Recomendamos enlazar un YouTube/Vimeo antes que subir un .mp4."
      footer={
        <>
          <button type="button" onClick={onCancel} style={{ padding: '0 14px', height: 40, border: '1px solid #3F3F3F', borderRadius: 10, background: 'transparent', color: '#D6D4D4', cursor: 'pointer' }}>Cancelar</button>
          <button type="submit" form="video-form" style={{ ...btnRed, height: 40, padding: '0 14px' }}>Guardar</button>
        </>
      }
    >
      <form id="video-form" onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <TextField label="Título" requiredMark error={errors.title?.message} {...register('title')} />
        <Controller control={control} name="poster_path" render={({ field }) => (
          <ImageUploadField label="Póster vertical" aspect="3/5" value={field.value} onChange={field.onChange} description="Idealmente 305×500 o proporción 3:5." />
        )} />
        <TextField label="URL del video" placeholder="https://youtube.com/watch?v=…" hint="YouTube, Vimeo o archivo .mp4 público." error={errors.video_url?.message} {...register('video_url')} />
        <Controller control={control} name="published" render={({ field }) => (
          <Switch checked={field.value} onChange={field.onChange} label={field.value ? 'Publicado' : 'Borrador'} />
        )} />
      </form>
    </Drawer>
  );
}
