// Operaciones criticas: tabla de clientes con chips de categorias arriba.

import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { adminCases } from '../../../lib/api/cases';
import type { CaseRow, CaseCategoryRow } from '../../../types/database';
import PageHeader, { btnRed, btnGhost } from '../../components/PageHeader';
import Drawer from '../../components/Drawer';
import ConfirmDialog from '../../components/ConfirmDialog';
import Switch from '../../components/Switch';
import { TextField, TextArea, SelectField } from '../../components/Field';
import ImageUploadField from '../../components/ImageUploadField';
import { useAdmin } from '../../auth/AdminProvider';
import { slugify } from '../../lib/slug';

const schema = z.object({
  client_name: z.string().min(2, 'Mínimo 2 caracteres'),
  sector: z.string().optional().or(z.literal('')),
  category_id: z.string().nullable(),
  description: z.string().optional().or(z.literal('')),
  logo_path: z.string().nullable(),
  published: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

export default function OperacionesPage() {
  const { session } = useAdmin();
  const isAdmin = session?.user.role === 'admin';
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const [cases, setCases] = useState<CaseRow[]>([]);
  const [categories, setCategories] = useState<CaseCategoryRow[]>([]);

  useEffect(() => {
    let alive = true;
    Promise.all([adminCases.list(), adminCases.categories.list()])
      .then(([cs, cats]) => {
        if (!alive) return;
        setCases(cs.sort((a, b) => a.sort_order - b.sort_order));
        setCategories(cats.sort((a, b) => a.sort_order - b.sort_order));
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'No pudimos cargar operaciones.'));
    return () => { alive = false; };
  }, [tick]);

  const [filter, setFilter] = useState<string>('all');
  const [editing, setEditing] = useState<CaseRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<CaseRow | null>(null);
  const [managingCats, setManagingCats] = useState(false);

  const visible = cases.filter((c) => filter === 'all' || c.category_id === filter);
  const total = cases.length;
  const perCat = (id: string) => cases.filter((c) => c.category_id === id).length;

  async function save(v: FormValues) {
    const now = new Date().toISOString();
    try {
      if (creating) {
        const last = cases.length > 0 ? cases[cases.length - 1].sort_order : 0;
        await adminCases.create({
          client_name: v.client_name, sector: v.sector || null,
          category_id: v.category_id, description: v.description || null,
          logo_path: v.logo_path, published: v.published,
          sort_order: last + 10, created_at: now, updated_at: now,
        });
        toast.success('Operación creada');
      } else if (editing) {
        await adminCases.update(editing.id, {
          client_name: v.client_name, sector: v.sector || null,
          category_id: v.category_id, description: v.description || null,
          logo_path: v.logo_path,
          published: v.published, updated_at: now,
        });
        toast.success('Operación actualizada');
      }
      setCreating(false); setEditing(null); refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos guardar.');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        breadcrumb={[{ label: 'Contenido', children: 'Contenido' }, { label: 'Operaciones críticas', children: 'Operaciones críticas' }]}
        title="Operaciones críticas"
        description="Clientes y sectores que aparecen bajo “27 operaciones críticas”."
        actions={
          <>
            <button type="button" style={btnGhost} onClick={() => setManagingCats(true)}>Gestionar categorías</button>
            <button type="button" style={btnRed} onClick={() => { setCreating(true); setEditing(null); }}>+ Nueva operación</button>
          </>
        }
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Chip on={filter === 'all'} count={total} onClick={() => setFilter('all')}>Todos</Chip>
        {categories.map((c) => (
          <Chip key={c.id} on={filter === c.id} count={perCat(c.id)} onClick={() => setFilter(c.id)}>
            {c.name}
          </Chip>
        ))}
      </div>

      <div style={{ background: '#202020', border: '1px solid #2F2F2F', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: 720, borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#A3A1A1', fontSize: 12, letterSpacing: '0.04em' }}>
                <th style={{ padding: '14px 18px', fontWeight: 600 }}>CLIENTE</th>
                <th style={{ padding: '14px 12px', fontWeight: 600 }}>SECTOR</th>
                <th style={{ padding: '14px 12px', fontWeight: 600 }}>CATEGORÍA</th>
                <th style={{ padding: '14px 12px', fontWeight: 600 }}>ESTADO</th>
                <th style={{ padding: '14px 18px 14px 12px', fontWeight: 600, textAlign: 'right' }}>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '28px 18px', color: '#A3A1A1', textAlign: 'center' }}>Sin operaciones en esta vista.</td></tr>
              ) : visible.map((c) => {
                const cat = categories.find((k) => k.id === c.category_id);
                return (
                  <tr key={c.id} style={{ borderTop: '1px solid #2F2F2F' }}>
                    <td style={{ padding: '12px 18px', color: '#F5F5F5', fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 28, height: 28, borderRadius: 6, background: '#161616', border: '1px solid #2F2F2F', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flex: '0 0 auto' }}>
                          {c.logo_path ? (
                            <img src={c.logo_path} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                          ) : (
                            <span aria-hidden="true" style={{ fontSize: 10, color: '#6E6D6D' }}>—</span>
                          )}
                        </div>
                        <span>{c.client_name}</span>
                      </div>
                    </td>
                    <td style={{ padding: 12, color: '#D6D4D4' }}>{c.sector ?? '—'}</td>
                    <td style={{ padding: 12, color: '#D6D4D4' }}>{cat?.name ?? '—'}</td>
                    <td style={{ padding: 12 }}>
                      <Switch size="sm" checked={c.published} onChange={async () => { try { await adminCases.setPublished(c.id, !c.published); refresh(); } catch (e) { toast.error(e instanceof Error ? e.message : 'No pudimos actualizar.'); } }} label={c.published ? 'Publicado' : 'Borrador'} />
                    </td>
                    <td style={{ padding: '12px 18px 12px 12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                        <button type="button" onClick={() => { setEditing(c); setCreating(false); }} style={iconBtn}><PencilIcon /></button>
                        {isAdmin && (
                          <button type="button" onClick={() => setToDelete(c)} style={iconBtn}><TrashIcon /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '14px 18px', borderTop: '1px solid #2F2F2F', fontSize: 13, color: '#A3A1A1' }}>
          {visible.length} de {total} operaciones cargadas
        </div>
      </div>

      {(creating || editing) && (
        <CaseForm
          key={editing?.id ?? 'new'}
          initial={editing}
          categories={categories}
          onCancel={() => { setCreating(false); setEditing(null); }}
          onSave={save}
        />
      )}

      {managingCats && (
        <CategoryManager
          onClose={() => { setManagingCats(false); refresh(); }}
          canDelete={isAdmin}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        destructive
        title={`Eliminar operación "${toDelete?.client_name ?? ''}"`}
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await adminCases.remove(toDelete.id);
            toast.success('Operación eliminada');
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

function CaseForm({ initial, categories, onCancel, onSave }: {
  initial: CaseRow | null;
  categories: CaseCategoryRow[];
  onCancel: () => void;
  onSave: (v: FormValues) => void;
}) {
  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial ? {
      client_name: initial.client_name, sector: initial.sector ?? '',
      category_id: initial.category_id, description: initial.description ?? '',
      logo_path: initial.logo_path,
      published: initial.published,
    } : { client_name: '', sector: '', category_id: categories[0]?.id ?? null, description: '', logo_path: null, published: true },
  });
  return (
    <Drawer
      open
      onClose={onCancel}
      title={initial ? `Editar “${initial.client_name}”` : 'Nueva operación'}
      footer={
        <>
          <button type="button" onClick={onCancel} style={{ padding: '0 14px', height: 40, border: '1px solid #3F3F3F', borderRadius: 10, background: 'transparent', color: '#D6D4D4', cursor: 'pointer' }}>Cancelar</button>
          <button type="submit" form="case-form" style={{ ...btnRed, height: 40, padding: '0 14px' }}>Guardar</button>
        </>
      }
    >
      <form id="case-form" onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <TextField label="Cliente" requiredMark error={errors.client_name?.message} {...register('client_name')} />
        <TextField label="Sector" placeholder="Ej. OEM & Minería" {...register('sector')} />
        <Controller control={control} name="logo_path" render={({ field }) => (
          <ImageUploadField
            label="Logo del cliente"
            aspect="1/1"
            value={field.value}
            onChange={field.onChange}
            description="Opcional. PNG o SVG con fondo transparente, cuadrado."
          />
        )} />
        <SelectField label="Categoría" {...register('category_id')}>
          <option value="">— Sin categoría —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </SelectField>
        <TextArea label="Descripción breve" hint="Opcional. Hoy no se muestra en la landing, pero se guarda para después." {...register('description')} />
        <Controller control={control} name="published" render={({ field }) => (
          <Switch checked={field.value} onChange={field.onChange} label={field.value ? 'Publicado' : 'Borrador'} />
        )} />
      </form>
    </Drawer>
  );
}

function CategoryManager({ onClose, canDelete }: { onClose: () => void; canDelete: boolean }) {
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);
  const [cats, setCats] = useState<CaseCategoryRow[]>([]);
  const [name, setName] = useState('');

  useEffect(() => {
    let alive = true;
    adminCases.categories.list()
      .then((rs) => { if (alive) setCats(rs.sort((a, b) => a.sort_order - b.sort_order)); })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'No pudimos cargar categorías.'));
    return () => { alive = false; };
  }, [tick]);

  async function create() {
    if (name.trim().length < 2) return;
    const now = new Date().toISOString();
    try {
      await adminCases.categories.create({
        name: name.trim(),
        slug: slugify(name.trim()),
        sort_order: (cats.length > 0 ? cats[cats.length - 1].sort_order : 0) + 10,
        published: true,
        created_at: now,
        updated_at: now,
      });
      setName('');
      refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos crear.');
    }
  }

  async function remove(id: string) {
    try {
      await adminCases.categories.remove(id);
      refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos eliminar.');
    }
  }

  return (
    <Drawer
      open
      onClose={onClose}
      title="Categorías de operaciones"
      description="Se usan como chips arriba del listado."
      footer={<button type="button" onClick={onClose} style={{ ...btnRed, height: 40, padding: '0 14px' }}>Listo</button>}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            placeholder="Nueva categoría"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); create(); } }}
            style={{ flex: 1, background: '#161616', border: '1px solid #3A3A3A', borderRadius: 10, color: '#F5F5F5', padding: '0 12px', height: 40 }}
          />
          <button type="button" onClick={create} style={{ ...btnRed, height: 40, padding: '0 14px' }}>+ Añadir</button>
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {cats.map((c) => (
            <li key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: '#262626', borderRadius: 10 }}>
              <span style={{ flex: 1 }}>{c.name}</span>
              <span style={{ fontSize: 12, color: '#A3A1A1' }}>/{c.slug}</span>
              {canDelete && (
                <button type="button" onClick={() => remove(c.id)} aria-label={`Eliminar ${c.name}`} style={iconBtn}>
                  <TrashIcon />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Drawer>
  );
}

function Chip({ on, count, onClick, children }: { on: boolean; count: number; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      minHeight: 40, padding: '0 16px',
      background: on ? '#D20F32' : '#202020',
      border: `2px solid #D20F32`,
      borderRadius: 10,
      color: '#fff', fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, cursor: 'pointer',
    }}>
      {children} <span style={{ fontWeight: 300, opacity: on ? 0.9 : 0.6 }}>({count})</span>
    </button>
  );
}
function PencilIcon() { return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D6D4D4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>; }
function TrashIcon() { return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B7D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>; }
const iconBtn: React.CSSProperties = {
  width: 32, height: 32, border: 0, borderRadius: 8, background: 'transparent',
  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
};
