import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format, formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';
import { adminAdmins, type AdminUserRow } from '../../../lib/api/admins';
import type { AdminRole } from '../../../types/database';
import { DATA_SOURCE } from '../../../lib/dataSource';
import { useAdmin } from '../../auth/AdminProvider';
import PageHeader, { btnRed } from '../../components/PageHeader';
import Drawer from '../../components/Drawer';
import ConfirmDialog from '../../components/ConfirmDialog';
import { TextField, SelectField } from '../../components/Field';

export default function UsuariosPage() {
  const { session } = useAdmin();
  const me = session?.user.id;

  const [rows, setRows] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [toRemove, setToRemove] = useState<AdminUserRow | null>(null);

  async function refresh() {
    setLoading(true);
    try {
      setRows(await adminAdmins.list());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo cargar.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function changeRole(u: AdminUserRow, role: AdminRole) {
    try {
      await adminAdmins.setRole(u.user_id, role);
      toast.success(`Rol de ${u.display_name ?? u.email} cambiado a ${role}.`);
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo actualizar.');
    }
  }

  async function doRemove() {
    if (!toRemove) return;
    try {
      await adminAdmins.remove(toRemove.user_id);
      toast.success('Usuario desactivado');
      setToRemove(null);
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo desactivar.');
    }
  }

  const sorted = useMemo(
    () => [...rows].sort((a, b) => (b.last_seen_at ?? '').localeCompare(a.last_seen_at ?? '')),
    [rows],
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        breadcrumb={[{ label: 'Gestión', children: 'Gestión' }, { label: 'Usuarios', children: 'Usuarios' }]}
        title="Usuarios del panel"
        description={DATA_SOURCE === 'mock'
          ? 'Modo demostración: las cuentas viven en tu navegador. Al conectar Supabase se gestionan vía auth + admins.'
          : 'Invita a nuevos editores o administradores por correo.'}
        actions={<button type="button" onClick={() => setInviting(true)} style={btnRed}>+ Invitar usuario</button>}
      />

      <div style={{ background: '#202020', border: '1px solid #2F2F2F', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: 640, borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#A3A1A1', fontSize: 12, letterSpacing: '0.04em' }}>
                <th style={th}>NOMBRE</th>
                <th style={th}>CORREO</th>
                <th style={th}>ROL</th>
                <th style={th}>ÚLTIMO ACCESO</th>
                <th style={{ ...th, textAlign: 'right' }}>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ padding: '28px 18px', color: '#A3A1A1', textAlign: 'center' }}>Cargando…</td></tr>
              ) : sorted.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '28px 18px', color: '#A3A1A1', textAlign: 'center' }}>Sin usuarios.</td></tr>
              ) : sorted.map((u) => {
                const isMe = u.user_id === me;
                return (
                  <tr key={u.user_id} style={{ borderTop: '1px solid #2F2F2F' }}>
                    <td style={{ padding: '14px 18px', color: '#F5F5F5', fontWeight: 600 }}>
                      {u.display_name ?? '—'} {isMe && <span style={{ fontSize: 11, color: '#A3A1A1', fontWeight: 400 }}>(tú)</span>}
                    </td>
                    <td style={{ padding: 14, color: '#D6D4D4' }}>{u.email || <span style={{ color: '#6E6D6D' }}>(oculto)</span>}</td>
                    <td style={{ padding: 14 }}>
                      <select
                        value={u.role}
                        disabled={isMe}
                        onChange={(e) => changeRole(u, e.target.value as AdminRole)}
                        style={{
                          background: '#161616', border: '1px solid #3A3A3A', borderRadius: 8,
                          color: '#F5F5F5', fontSize: 13, padding: '6px 10px', minHeight: 32,
                          opacity: isMe ? 0.6 : 1, cursor: isMe ? 'not-allowed' : 'pointer',
                        }}
                      >
                        <option value="admin">admin</option>
                        <option value="editor">editor</option>
                      </select>
                    </td>
                    <td style={{ padding: 14, color: '#D6D4D4', fontSize: 13 }}>
                      {u.last_seen_at
                        ? <span title={format(new Date(u.last_seen_at), "d/MM/yyyy HH:mm", { locale: es })}>hace {formatDistanceToNow(new Date(u.last_seen_at), { locale: es })}</span>
                        : <span style={{ color: '#8F8D8D' }}>Nunca</span>}
                    </td>
                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => setToRemove(u)}
                        disabled={isMe}
                        style={{
                          background: 'transparent',
                          border: '1px solid rgba(255,107,125,0.35)',
                          borderRadius: 8, color: '#FF6B7D',
                          padding: '6px 10px', fontSize: 12, fontWeight: 600,
                          cursor: isMe ? 'not-allowed' : 'pointer',
                          opacity: isMe ? 0.4 : 1,
                        }}
                      >
                        Desactivar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {inviting && (
        <InviteForm
          onCancel={() => setInviting(false)}
          onCreated={() => { setInviting(false); refresh(); }}
        />
      )}

      <ConfirmDialog
        open={toRemove !== null}
        destructive
        title={`Desactivar a ${toRemove?.display_name ?? toRemove?.email}`}
        description="Pierde acceso al panel inmediatamente. En Supabase el usuario queda creado en auth pero sin fila de admins."
        confirmLabel="Desactivar"
        onConfirm={doRemove}
        onCancel={() => setToRemove(null)}
      />
    </div>
  );
}

const schema = z.object({
  email: z.string().email('Correo inválido'),
  display_name: z.string().min(2, 'Mínimo 2 caracteres'),
  role: z.enum(['admin', 'editor']),
  password: z.string().optional().or(z.literal('')),
});
type FormValues = z.infer<typeof schema>;

function InviteForm({ onCancel, onCreated }: { onCancel: () => void; onCreated: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', display_name: '', role: 'editor', password: '' },
  });

  async function onSubmit(v: FormValues) {
    try {
      await adminAdmins.invite(v);
      toast.success(DATA_SOURCE === 'mock' ? 'Usuario creado (demo)' : 'Invitación enviada');
      onCreated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo invitar.');
    }
  }

  return (
    <Drawer
      open
      onClose={onCancel}
      title="Invitar usuario"
      description={DATA_SOURCE === 'mock'
        ? 'En demo se crea una cuenta local. Para iniciar sesión usa demo1234 como contraseña (los dos usuarios de muestra son los únicos con login).'
        : DATA_SOURCE === 'rest'
        ? 'Define la contraseña inicial y compártela con el usuario. Podrá cambiarla después desde su propio panel.'
        : 'Se envía una invitación por correo mediante la Edge Function invite_admin.'}
      footer={
        <>
          <button type="button" onClick={onCancel} style={{ padding: '0 14px', height: 40, border: '1px solid #3F3F3F', borderRadius: 10, background: 'transparent', color: '#D6D4D4', cursor: 'pointer' }}>Cancelar</button>
          <button type="submit" form="invite-form" disabled={isSubmitting} style={{ ...btnRed, height: 40, padding: '0 14px', opacity: isSubmitting ? 0.7 : 1 }}>
            {isSubmitting ? 'Invitando…' : 'Invitar'}
          </button>
        </>
      }
    >
      <form id="invite-form" onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <TextField label="Nombre" requiredMark error={errors.display_name?.message} {...register('display_name')} />
        <TextField label="Correo" type="email" requiredMark error={errors.email?.message} {...register('email')} />
        {DATA_SOURCE === 'rest' && (
          <TextField label="Contraseña inicial" type="password" requiredMark hint="Mínimo 8 caracteres. Compártela con el usuario de forma segura." {...register('password')} />
        )}
        <SelectField label="Rol" {...register('role')}>
          <option value="editor">Editor (CRUD de contenido, sin solicitudes ni usuarios)</option>
          <option value="admin">Administrador (todo)</option>
        </SelectField>
      </form>
    </Drawer>
  );
}

const th: React.CSSProperties = { padding: '14px 18px', fontWeight: 600 };
