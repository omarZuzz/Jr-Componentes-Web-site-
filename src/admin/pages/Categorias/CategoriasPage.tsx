// Gestiona product_categories y brands en una sola pagina con dos listas
// laterales. No se puede borrar una categoria/marca con equipos asociados.

import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import PageHeader, { btnRed, btnGhost } from '../../components/PageHeader';
import Drawer from '../../components/Drawer';
import ConfirmDialog from '../../components/ConfirmDialog';
import Switch from '../../components/Switch';
import ImageUploadField from '../../components/ImageUploadField';
import { TextField } from '../../components/Field';
import { adminProducts, adminProductCategories, adminProductBrands } from '../../../lib/api/products';
import { storageUrl } from '../../../lib/storage';
import type { ProductCategoryRow, BrandRow, ProductRow } from '../../../types/database';
import { useAdmin } from '../../auth/AdminProvider';
import { slugify } from '../../lib/slug';

type Kind = 'category' | 'brand';

export default function CategoriasPage() {
  const { session } = useAdmin();
  const isAdmin = session?.user.role === 'admin';
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const [products, setProducts] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<ProductCategoryRow[]>([]);
  const [brands, setBrands] = useState<BrandRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [ps, cs, bs] = await Promise.all([
          adminProducts.list(),
          adminProductCategories.list(),
          adminProductBrands.list(),
        ]);
        if (cancelled) return;
        setProducts(ps);
        setCategories([...cs].sort((a, b) => a.sort_order - b.sort_order));
        setBrands([...bs].sort((a, b) => a.sort_order - b.sort_order));
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : 'Error al cargar');
      }
    })();
    return () => { cancelled = true; };
  }, [tick]);

  const catCount = (id: string) => products.filter((p) => p.category_id === id).length;
  const brandCount = (id: string) => products.filter((p) => p.brand_id === id).length;

  const [editing, setEditing] = useState<{ kind: Kind; row: ProductCategoryRow | BrandRow | null } | null>(null);
  const [toDelete, setToDelete] = useState<{ kind: Kind; row: ProductCategoryRow | BrandRow; count: number } | null>(null);

  async function handleDelete() {
    if (!toDelete) return;
    if (toDelete.count > 0) {
      toast.error('No se puede eliminar: tiene equipos asociados.');
      setToDelete(null);
      return;
    }
    try {
      if (toDelete.kind === 'category') {
        await adminProductCategories.remove(toDelete.row.id);
      } else {
        await adminProductBrands.remove(toDelete.row.id);
      }
      toast.success('Eliminado');
      setToDelete(null);
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo eliminar');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        breadcrumb={[{ label: 'Contenido', children: 'Contenido' }, { label: 'Categorías y marcas', children: 'Categorías y marcas' }]}
        title="Categorías y marcas"
        description="Taxonomía del catálogo. No se puede borrar una categoría o marca con equipos asociados."
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 22, alignItems: 'start' }}>
        <ListPanel
          title="Categorías de equipos"
          rows={categories}
          countFor={catCount}
          onNew={() => setEditing({ kind: 'category', row: null })}
          onEdit={(r) => setEditing({ kind: 'category', row: r })}
          onDelete={isAdmin ? (r) => setToDelete({ kind: 'category', row: r, count: catCount(r.id) }) : undefined}
        />
        <ListPanel
          title="Marcas"
          rows={brands}
          countFor={brandCount}
          onNew={() => setEditing({ kind: 'brand', row: null })}
          onEdit={(r) => setEditing({ kind: 'brand', row: r })}
          onDelete={isAdmin ? (r) => setToDelete({ kind: 'brand', row: r, count: brandCount(r.id) }) : undefined}
          renderExtra={(r) => {
            const lp = (r as BrandRow).logo_path;
            if (!lp) return null;
            const src = lp.startsWith('data:') || lp.startsWith('http') || lp.startsWith('/') ? lp : storageUrl(lp);
            return <img src={src} alt="" style={{ width: 40, height: 20, objectFit: 'contain' }} />;
          }}
        />
      </div>

      {editing && (
        <TaxonomyForm
          key={editing.row?.id ?? 'new'}
          kind={editing.kind}
          initial={editing.row}
          existingSlugs={new Set(
            (editing.kind === 'category' ? categories : brands)
              .filter((r) => r.id !== editing.row?.id)
              .map((r) => r.slug),
          )}
          onCancel={() => setEditing(null)}
          onSaved={() => { setEditing(null); refresh(); }}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        destructive
        title={`Eliminar ${toDelete?.kind === 'category' ? 'categoría' : 'marca'} "${toDelete && ('name' in toDelete.row ? toDelete.row.name : '')}"`}
        description={
          toDelete && toDelete.count > 0
            ? `Tiene ${toDelete.count} equipo${toDelete.count === 1 ? '' : 's'} asociado${toDelete.count === 1 ? '' : 's'} y no se puede eliminar. Reasigna esos equipos primero.`
            : 'Esta acción no se puede deshacer.'
        }
        confirmLabel={toDelete && toDelete.count > 0 ? 'Entendido' : 'Eliminar'}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

function ListPanel<T extends ProductCategoryRow | BrandRow>({
  title, rows, countFor, onNew, onEdit, onDelete, renderExtra,
}: {
  title: string;
  rows: T[];
  countFor: (id: string) => number;
  onNew: () => void;
  onEdit: (r: T) => void;
  onDelete?: (r: T) => void;
  renderExtra?: (r: T) => React.ReactNode;
}) {
  return (
    <section style={{ background: '#202020', border: '1px solid #2F2F2F', borderRadius: 16, padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{title}</h2>
        <button type="button" onClick={onNew} style={{ ...btnGhost, minHeight: 36, fontSize: 13 }}>+ Nuevo</button>
      </div>
      {rows.length === 0 ? (
        <p style={{ margin: 0, color: '#A3A1A1', fontSize: 14 }}>Todavía no hay ítems.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {rows.map((r) => (
            <li key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 10, background: '#262626' }}>
              {renderExtra?.(r)}
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
                <span style={{ fontWeight: 600, color: '#F5F5F5' }}>{r.name}</span>
                <span style={{ fontSize: 12, color: '#A3A1A1' }}>
                  /{r.slug} · {countFor(r.id)} equipo{countFor(r.id) === 1 ? '' : 's'}
                </span>
              </div>
              <button type="button" onClick={() => onEdit(r)} style={iconBtn} aria-label={`Editar ${r.name}`}>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D6D4D4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 20h4L19 9l-4-4L4 16z" />
                </svg>
              </button>
              {onDelete && (
                <button type="button" onClick={() => onDelete(r)} style={iconBtn} aria-label={`Eliminar ${r.name}`}>
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B7D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                  </svg>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const schema = z.object({
  name: z.string().min(2, 'Mínimo 2 caracteres'),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones'),
  published: z.boolean(),
  logo_path: z.string().nullable(),
});
type FormValues = z.infer<typeof schema>;

function TaxonomyForm({
  kind, initial, existingSlugs, onCancel, onSaved,
}: {
  kind: Kind;
  initial: ProductCategoryRow | BrandRow | null;
  existingSlugs: Set<string>;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const isBrand = kind === 'brand';
  const { register, handleSubmit, watch, setValue, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial ? {
      name: initial.name,
      slug: initial.slug,
      published: initial.published,
      logo_path: (initial as BrandRow).logo_path ?? null,
    } : { name: '', slug: '', published: true, logo_path: null },
  });

  const name = watch('name');
  const [slugTouched, setSlugTouched] = useState(initial !== null);
  // Autogen slug
  if (!slugTouched && name) {
    const s = slugify(name);
    if (watch('slug') !== s) setValue('slug', s);
  }

  async function onSave(v: FormValues) {
    if (existingSlugs.has(v.slug)) { toast.error('Ese slug ya está en uso.'); return; }
    const now = new Date().toISOString();
    try {
      if (isBrand) {
        const payload = { name: v.name, slug: v.slug, published: v.published, logo_path: v.logo_path };
        if (initial) {
          await adminProductBrands.update(initial.id, { ...payload, updated_at: now });
        } else {
          // sort_order basado en timestamp: evita colisiones aproximadas y ordena.
          await adminProductBrands.create({ ...payload, sort_order: Math.floor(Date.now() / 1000), created_at: now, updated_at: now } as Omit<BrandRow, 'id'>);
        }
      } else {
        const payload = { name: v.name, slug: v.slug, published: v.published };
        if (initial) {
          await adminProductCategories.update(initial.id, { ...payload, updated_at: now });
        } else {
          await adminProductCategories.create({ ...payload, sort_order: Math.floor(Date.now() / 1000), created_at: now, updated_at: now } as Omit<ProductCategoryRow, 'id'>);
        }
      }
      toast.success(initial ? 'Actualizado' : 'Creado');
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar');
    }
  }

  return (
    <Drawer
      open
      onClose={onCancel}
      title={initial ? `Editar “${initial.name}”` : `Nueva ${isBrand ? 'marca' : 'categoría'}`}
      footer={
        <>
          <button type="button" onClick={onCancel} style={{ padding: '0 14px', height: 40, border: '1px solid #3F3F3F', borderRadius: 10, background: 'transparent', color: '#D6D4D4', cursor: 'pointer' }}>Cancelar</button>
          <button type="submit" form="tax-form" style={{ ...btnRed, height: 40, padding: '0 14px' }}>Guardar</button>
        </>
      }
    >
      <form id="tax-form" onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <TextField label="Nombre" requiredMark error={errors.name?.message} {...register('name')} />
        <TextField label="URL pública" requiredMark hint={`/${watch('slug') || '…'}`} error={errors.slug?.message} {...register('slug', { onChange: () => setSlugTouched(true), setValueAs: (v) => slugify(String(v)) })} />
        {isBrand && (
          <Controller
            control={control}
            name="logo_path"
            render={({ field }) => (
              <ImageUploadField
                label="Logo"
                aspect="2/1"
                value={field.value}
                onChange={field.onChange}
                description="PNG o WebP con fondo transparente."
              />
            )}
          />
        )}
        <Controller
          control={control}
          name="published"
          render={({ field }) => <Switch checked={field.value} onChange={field.onChange} label={field.value ? 'Publicado' : 'Borrador'} />}
        />
      </form>
    </Drawer>
  );
}

const iconBtn: React.CSSProperties = {
  width: 32, height: 32, border: 0, borderRadius: 8, background: 'transparent',
  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
};
