import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { adminLocations } from '../../../lib/api/locations';
import type { LocationRow } from '../../../types/database';
import PageHeader, { btnRed } from '../../components/PageHeader';
import Drawer from '../../components/Drawer';
import ConfirmDialog from '../../components/ConfirmDialog';
import Switch from '../../components/Switch';
import { TextField, TextArea } from '../../components/Field';
import { useAdmin } from '../../auth/AdminProvider';

const schema = z.object({
  city: z.string().min(2, 'Mínimo 2 caracteres'),
  address: z.string().optional().or(z.literal('')),
  note: z.string().optional().or(z.literal('')),
  email: z.string().email('Correo inválido').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  maps_url: z.string().url('URL inválida').optional().or(z.literal('')),
  published: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

export default function SedesPage() {
  const { session } = useAdmin();
  const isAdmin = session?.user.role === 'admin';
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);
  const [rows, setRows] = useState<LocationRow[]>([]);

  useEffect(() => {
    let alive = true;
    adminLocations.list()
      .then((rs) => { if (alive) setRows(rs.sort((a, b) => a.sort_order - b.sort_order)); })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'No pudimos cargar sedes.'));
    return () => { alive = false; };
  }, [tick]);

  const [editing, setEditing] = useState<LocationRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<LocationRow | null>(null);

  function openNew() { setCreating(true); setEditing(null); }
  function openEdit(r: LocationRow) { setEditing(r); setCreating(false); }
  function closeDrawer() { setEditing(null); setCreating(false); }

  async function save(values: FormValues) {
    const now = new Date().toISOString();
    try {
      if (creating) {
        const last = rows.length > 0 ? rows[rows.length - 1].sort_order : 0;
        await adminLocations.create({
          city: values.city,
          address: values.address || null,
          note: values.note || null,
          email: values.email || null,
          phone: values.phone || null,
          maps_url: values.maps_url || null,
          published: values.published,
          sort_order: last + 10,
          created_at: now,
          updated_at: now,
        });
        toast.success('Sede creada');
      } else if (editing) {
        await adminLocations.update(editing.id, {
          city: values.city,
          address: values.address || null,
          note: values.note || null,
          email: values.email || null,
          phone: values.phone || null,
          maps_url: values.maps_url || null,
          published: values.published,
          updated_at: now,
        });
        toast.success('Sede actualizada');
      }
      closeDrawer();
      refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos guardar la sede.');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        breadcrumb={[{ label: 'Contenido', children: 'Contenido' }, { label: 'Sedes', children: 'Sedes' }]}
        title="Sedes"
        description="Ciudades y oficinas que aparecen en el footer y en el cotizador."
        actions={<button type="button" style={btnRed} onClick={openNew}>+ Nueva sede</button>}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 14 }}>
        {rows.map((r) => (
          <article key={r.id} style={cardStyle(r.published)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <h3 style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontSize: 24, color: '#fff' }}>{r.city}</h3>
                {r.address && <p style={{ margin: '6px 0 0', fontSize: 13, color: '#D6D4D4' }}>{r.address}</p>}
                {r.note && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#A3A1A1' }}>{r.note}</p>}
              </div>
              <StatusDot on={r.published} />
            </div>
            <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" onClick={() => openEdit(r)} style={linkBtn}>Editar</button>
              {isAdmin && (
                <button type="button" onClick={() => setToDelete(r)} style={{ ...linkBtn, color: '#FF6B7D' }}>Eliminar</button>
              )}
            </div>
          </article>
        ))}
        <button type="button" onClick={openNew} style={addCardStyle}>+ Nueva sede</button>
      </div>

      {(creating || editing) && (
        <LocationForm
          key={editing?.id ?? 'new'}
          initial={editing}
          onCancel={closeDrawer}
          onSave={save}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        destructive
        title={`Eliminar sede "${toDelete?.city ?? ''}"`}
        description="También se quitarán sus referencias futuras en solicitudes. Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await adminLocations.remove(toDelete.id);
            toast.success('Sede eliminada');
            setToDelete(null);
            refresh();
          } catch (e) {
            toast.error(e instanceof Error ? e.message : 'No pudimos eliminar.');
          }
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

function LocationForm({
  initial, onSave, onCancel,
}: {
  initial: LocationRow | null;
  onSave: (v: FormValues) => void;
  onCancel: () => void;
}) {
  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial ? {
      city: initial.city,
      address: initial.address ?? '',
      note: initial.note ?? '',
      email: initial.email ?? '',
      phone: initial.phone ?? '',
      maps_url: initial.maps_url ?? '',
      published: initial.published,
    } : { city: '', address: '', note: '', email: '', phone: '', maps_url: '', published: true },
  });

  return (
    <Drawer
      open
      onClose={onCancel}
      title={initial ? `Editar “${initial.city}”` : 'Nueva sede'}
      description="La ciudad y la dirección se muestran en el footer; el correo alimenta el cotizador."
      footer={
        <>
          <button type="button" style={{ padding: '0 14px', height: 40, border: '1px solid #3F3F3F', borderRadius: 10, background: 'transparent', color: '#D6D4D4', cursor: 'pointer' }} onClick={onCancel}>Cancelar</button>
          <button type="submit" form="sede-form" style={{ padding: '0 14px', height: 40, border: 0, borderRadius: 10, background: '#D20F32', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Guardar</button>
        </>
      }
    >
      <form id="sede-form" onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <TextField label="Ciudad" requiredMark error={errors.city?.message} {...register('city')} />
        <TextField label="Dirección" {...register('address')} />
        <TextArea label="Nota" hint="Texto corto bajo la dirección (ej. horario, especialidad)" {...register('note')} />
        <TextField label="Correo" type="email" error={errors.email?.message} {...register('email')} />
        <TextField label="Teléfono" {...register('phone')} />
        <TextField label="Google Maps URL" error={errors.maps_url?.message} {...register('maps_url')} />
        <div>
          <Controller
            name="published"
            control={control}
            render={({ field }) => (
              <Switch checked={field.value} onChange={field.onChange} label={field.value ? 'Publicado' : 'Borrador'} />
            )}
          />
        </div>
      </form>
    </Drawer>
  );
}

function StatusDot({ on }: { on: boolean }) {
  return (
    <span
      title={on ? 'Publicado' : 'Borrador'}
      style={{ width: 10, height: 10, borderRadius: '50%', background: on ? '#7DDC93' : '#FFD230', flex: 'none' }}
    />
  );
}

const cardStyle = (published: boolean): React.CSSProperties => ({
  background: '#202020',
  border: '1px solid #2F2F2F',
  borderRadius: 14,
  padding: 18,
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  minHeight: 160,
  opacity: published ? 1 : 0.82,
});
const addCardStyle: React.CSSProperties = {
  minHeight: 160,
  border: '1px dashed #3A3A3A',
  background: '#161616',
  borderRadius: 14,
  color: '#A3A1A1',
  cursor: 'pointer',
  fontFamily: 'Inter, sans-serif',
  fontSize: 14,
  fontWeight: 600,
};
const linkBtn: React.CSSProperties = {
  background: 'transparent',
  border: 0,
  color: '#D6D4D4',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  padding: '4px 8px',
  borderRadius: 6,
};
