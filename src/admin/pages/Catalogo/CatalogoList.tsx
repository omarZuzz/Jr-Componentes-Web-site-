import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'sonner';
import { adminProducts, adminProductPhotos } from '../../../lib/api/products';
import { storageUrl } from '../../../lib/storage';
import type { ProductRow, ProductPhotoRow, BrandRow, ProductCategoryRow } from '../../../types/database';
import { useAdmin } from '../../auth/AdminProvider';
import ConfirmDialog from '../../components/ConfirmDialog';
import Switch from '../../components/Switch';
import { downloadCSV } from '../../lib/csv';
import { uniqueSlug } from '../../lib/slug';

type Tab = 'todos' | 'venta' | 'arriendo' | 'borradores';

export default function CatalogoList() {
  const navigate = useNavigate();
  const { session } = useAdmin();
  const isAdmin = session?.user.role === 'admin';

  const [tick, setTick] = useState(0);
  const forceRefresh = () => setTick((t) => t + 1);

  const [products, setProducts] = useState<ProductRow[]>([]);
  const [brands, setBrands] = useState<BrandRow[]>([]);
  const [categories, setCategories] = useState<ProductCategoryRow[]>([]);
  const [photosByProduct, setPhotosByProduct] = useState<Map<string, ProductPhotoRow[]>>(() => new Map());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [ps, bs, cs] = await Promise.all([
          adminProducts.list(),
          adminProducts.brands(),
          adminProducts.categories(),
        ]);
        if (cancelled) return;
        setProducts(ps);
        setBrands(bs);
        setCategories(cs);
        const photos = await adminProductPhotos.listForMany(ps.map((p) => p.id));
        if (cancelled) return;
        setPhotosByProduct(photos);
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : 'Error al cargar catálogo');
      }
    })();
    return () => { cancelled = true; };
  }, [tick]);

  const [tab, setTab] = useState<Tab>('todos');
  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState<string>('all');
  const [brandId, setBrandId] = useState<string>('all');
  const [toDelete, setToDelete] = useState<ProductRow | null>(null);

  const brandById = useMemo(() => new Map(brands.map((b) => [b.id, b])), [brands]);
  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const counts = useMemo(() => {
    const c = { todos: 0, venta: 0, arriendo: 0, borradores: 0 };
    for (const p of products) {
      c.todos++;
      if (!p.published) c.borradores++;
      if (p.modes.includes('venta')) c.venta++;
      if (p.modes.includes('arriendo')) c.arriendo++;
    }
    return c;
  }, [products]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .filter((p) => {
        if (tab === 'venta' && !p.modes.includes('venta')) return false;
        if (tab === 'arriendo' && !p.modes.includes('arriendo')) return false;
        if (tab === 'borradores' && p.published) return false;
        if (categoryId !== 'all' && p.category_id !== categoryId) return false;
        if (brandId !== 'all' && p.brand_id !== brandId) return false;
        if (term) {
          const hay = (p.name + ' ' + (p.model ?? '')).toLowerCase();
          if (!hay.includes(term)) return false;
        }
        return true;
      });
  }, [products, tab, q, categoryId, brandId]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const ids = filtered.map((p) => p.id);
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    const nextOrder = arrayMove(ids, oldIndex, newIndex);
    const outOfView = products
      .filter((p) => !ids.includes(p.id))
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((p) => p.id);
    try {
      await adminProducts.reorder([...nextOrder, ...outOfView]);
      forceRefresh();
      toast.success('Orden actualizado');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo reordenar');
    }
  }

  async function togglePublished(p: ProductRow) {
    try {
      await adminProducts.setPublished(p.id, !p.published);
      forceRefresh();
      toast.success(`${p.name} ${!p.published ? 'publicado' : 'pasa a borrador'}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo cambiar el estado');
    }
  }
  async function toggleFeatured(p: ProductRow) {
    try {
      await adminProducts.update(p.id, { featured: !p.featured });
      forceRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo actualizar');
    }
  }
  async function duplicate(p: ProductRow) {
    const taken = new Set(products.map((x) => x.slug));
    const { id: _ignore, ...rest } = p;
    void _ignore;
    const copy = {
      ...rest,
      name: `${p.name} (copia)`,
      slug: uniqueSlug(`${p.slug}-copia`, taken),
      published: false,
      sort_order: p.sort_order + 1,
    };
    try {
      const created = await adminProducts.create(copy);
      forceRefresh();
      toast.success('Equipo duplicado como borrador');
      navigate(`/admin/catalogo/${created.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo duplicar');
    }
  }
  async function confirmDelete() {
    if (!toDelete) return;
    try {
      await adminProducts.remove(toDelete.id);
      setToDelete(null);
      forceRefresh();
      toast.success('Equipo eliminado');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo eliminar');
    }
  }

  function exportCsv() {
    downloadCSV(
      `catalogo-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Nombre', 'Modelo', 'Categoria', 'Marca', 'Modalidad', 'Torque min (Nm)', 'Torque max (Nm)', 'Publicado', 'Destacado'],
      filtered.map((p) => [
        p.name,
        p.model ?? '',
        catById.get(p.category_id ?? '')?.name ?? '',
        brandById.get(p.brand_id ?? '')?.name ?? '',
        p.modes.join('+'),
        p.torque_min_nm,
        p.torque_max_nm,
        p.published ? 'si' : 'no',
        p.featured ? 'si' : 'no',
      ]),
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 13, color: '#A3A1A1' }}>
            Contenido / <span style={{ color: '#F5F5F5' }}>Catálogo</span>
          </div>
          <h1 style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontWeight: 700, fontSize: 40, lineHeight: 1.05, color: '#fff' }}>
            Catálogo de equipos
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: '#A3A1A1' }}>
            Equipos que se muestran en "Encuentra el equipo exacto", en venta, arriendo o ambos.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" onClick={exportCsv} style={buttonGhost}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F5F5F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
            </svg>
            Exportar CSV
          </button>
          <Link to="/admin/catalogo/importar" style={buttonGhost}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F5F5F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20V9M7 14l5-5 5 5M5 4h14" />
            </svg>
            Importar Excel
          </Link>
          <Link to="/admin/catalogo/nuevo" style={buttonRed}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Nuevo equipo
          </Link>
        </div>
      </header>

      {/* Tabs + filtros */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div role="tablist" aria-label="Modalidad" style={{ display: 'flex', gap: 4, background: '#202020', border: '1px solid #2F2F2F', borderRadius: 12, padding: 4 }}>
          {(
            [
              ['todos', 'Todos', counts.todos],
              ['venta', 'Venta', counts.venta],
              ['arriendo', 'Arriendo', counts.arriendo],
              ['borradores', 'Borradores', counts.borradores],
            ] as const
          ).map(([id, label, c]) => {
            const on = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setTab(id as Tab)}
                style={{
                  minHeight: 36,
                  padding: '0 14px',
                  border: 0,
                  borderRadius: 9,
                  background: on ? '#D20F32' : 'transparent',
                  color: on ? '#fff' : '#D6D4D4',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {label} <span style={{ opacity: on ? 0.85 : 1, color: on ? '#fff' : '#8F8D8D' }}>{c}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 40, padding: '0 12px', background: '#202020', border: '1px solid #2F2F2F', borderRadius: 10, minWidth: 240 }}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8F8D8D" strokeWidth="2" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M20 20l-4.8-4.8" />
            </svg>
            <input
              type="search"
              placeholder="Buscar por nombre o modelo"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              style={{ flex: 1, minWidth: 0, background: 'transparent', border: 0, outline: 'none', color: '#F5F5F5', fontFamily: 'Inter, sans-serif', fontSize: 14 }}
            />
          </label>
          <select aria-label="Categoría" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} style={selectStyle}>
            <option value="all">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select aria-label="Marca" value={brandId} onChange={(e) => setBrandId(e.target.value)} style={selectStyle}>
            <option value="all">Todas las marcas</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla */}
      <div style={{ background: '#202020', border: '1px solid #2F2F2F', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: 900, borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#A3A1A1', fontSize: 12, letterSpacing: '0.04em' }}>
                <th scope="col" style={th(28, '14px 8px 14px 18px')}><span className="sr-only">Orden</span></th>
                <th scope="col" style={th(undefined, '14px 12px')}>EQUIPO</th>
                <th scope="col" style={th(undefined, '14px 12px')}>CATEGORÍA</th>
                <th scope="col" style={th(undefined, '14px 12px')}>MARCA</th>
                <th scope="col" style={th(undefined, '14px 12px')}>MODALIDAD</th>
                <th scope="col" style={th(undefined, '14px 12px')}>TORQUE</th>
                <th scope="col" style={th(undefined, '14px 12px')}>ESTADO</th>
                <th scope="col" style={{ ...th(undefined, '14px 18px 14px 12px'), textAlign: 'right' }}>ACCIONES</th>
              </tr>
            </thead>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={filtered.map((p) => p.id)} strategy={verticalListSortingStrategy}>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ padding: '32px 18px', color: '#A3A1A1', textAlign: 'center' }}>
                        Ningún equipo coincide con esta vista.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((p) => (
                      <Row
                        key={p.id}
                        product={p}
                        brand={brandById.get(p.brand_id ?? '')}
                        category={catById.get(p.category_id ?? '')}
                        photos={photosByProduct.get(p.id) ?? []}
                        onEdit={() => navigate(`/admin/catalogo/${p.id}`)}
                        onDuplicate={() => duplicate(p)}
                        onDelete={() => setToDelete(p)}
                        onTogglePublished={() => togglePublished(p)}
                        onToggleFeatured={() => toggleFeatured(p)}
                        canDelete={isAdmin}
                      />
                    ))
                  )}
                </tbody>
              </SortableContext>
            </DndContext>
          </table>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 18px', borderTop: '1px solid #2F2F2F', fontSize: 13, color: '#A3A1A1' }}>
          <span>
            Arrastra las filas para cambiar el orden en la web · Mostrando {filtered.length} de {products.length}
          </span>
        </div>
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        destructive
        title={`Eliminar "${toDelete?.name ?? ''}"`}
        description="Se borra el equipo y sus fotos. Esta acción no se puede deshacer."
        confirmLabel="Sí, eliminar"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

// ---------- Row sortable ----------

function Row({
  product: p,
  brand,
  category,
  photos,
  onEdit,
  onDuplicate,
  onDelete,
  onTogglePublished,
  onToggleFeatured,
  canDelete,
}: {
  product: ProductRow;
  brand: BrandRow | undefined;
  category: ProductCategoryRow | undefined;
  photos: ProductPhotoRow[];
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onTogglePublished: () => void;
  onToggleFeatured: () => void;
  canDelete: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: p.id });

  const main = photos.find((ph) => ph.is_main) ?? photos[0];
  const photoCountLabel = photos.length === 0
    ? 'Sin fotos'
    : photos.length === 1
      ? '1 foto'
      : `${photos.length} fotos`;
  const docLabel = p.datasheet_path ? 'ficha PDF cargada' : 'ficha PDF pendiente';

  return (
    <tr
      ref={setNodeRef}
      style={{
        borderTop: '1px solid #2F2F2F',
        background: isDragging ? '#262626' : 'transparent',
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      <td style={{ padding: '12px 8px 12px 18px', color: '#6E6D6D' }}>
        <button
          type="button"
          aria-label={`Reordenar ${p.name}`}
          {...attributes}
          {...listeners}
          style={{
            width: 24,
            height: 32,
            background: 'transparent',
            border: 0,
            cursor: 'grab',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#6E6D6D',
          }}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="#6E6D6D">
            <circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" />
            <circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" />
            <circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" />
          </svg>
        </button>
      </td>
      <td style={{ padding: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span
            style={{
              width: 52,
              height: 52,
              flex: '0 0 auto',
              borderRadius: 10,
              background: '#2A2A2A',
              border: '1px solid #333',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {main ? (
              <img src={main.path.startsWith('data:') || main.path.startsWith('http') || main.path.startsWith('/') ? main.path : storageUrl(main.path)} alt="" style={{ width: 46, height: 46, objectFit: 'contain' }} />
            ) : (
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6E6D6D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="9" cy="10" r="2" />
                <path d="M21 16l-5-5-9 9" />
              </svg>
            )}
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            <span style={{ fontWeight: 600, color: '#fff' }}>{p.name}{p.model ? ` ${p.model}` : ''}</span>
            <span style={{ fontSize: 12, color: '#A3A1A1' }}>
              {photoCountLabel} · {docLabel}
            </span>
          </span>
        </div>
      </td>
      <td style={{ padding: 12, color: '#D6D4D4' }}>{category?.name ?? '—'}</td>
      <td style={{ padding: 12, color: '#D6D4D4' }}>{brand?.name ?? '—'}</td>
      <td style={{ padding: 12 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {p.modes.includes('venta') && (
            <span style={chip('rgba(255,210,48,0.12)', 'rgba(255,210,48,0.45)', '#FFD230')}>Venta</span>
          )}
          {p.modes.includes('arriendo') && (
            <span style={chip('rgba(120,170,255,0.12)', 'rgba(120,170,255,0.45)', '#9CC1FF')}>Arriendo</span>
          )}
        </div>
      </td>
      <td style={{ padding: 12, color: '#D6D4D4', whiteSpace: 'nowrap' }}>
        {p.torque_min_nm != null && p.torque_max_nm != null && (p.torque_min_nm || p.torque_max_nm)
          ? `${p.torque_min_nm}–${p.torque_max_nm} Nm`
          : '—'}
      </td>
      <td style={{ padding: 12 }}>
        <Switch checked={p.published} onChange={onTogglePublished} label={p.published ? 'Publicado' : 'Borrador'} size="sm" />
      </td>
      <td style={{ padding: '12px 18px 12px 12px' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
          <IconBtn aria-label={p.featured ? 'Quitar destacado' : 'Destacar'} onClick={onToggleFeatured}>
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill={p.featured ? '#FFD230' : 'none'} stroke={p.featured ? '#FFD230' : '#D6D4D4'} strokeWidth="1.8" strokeLinejoin="round">
              <path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.8z" />
            </svg>
          </IconBtn>
          <IconBtn aria-label="Editar" onClick={onEdit}>
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#D6D4D4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 20h4L19 9l-4-4L4 16z" />
            </svg>
          </IconBtn>
          <IconBtn aria-label="Duplicar" onClick={onDuplicate}>
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#D6D4D4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
            </svg>
          </IconBtn>
          {canDelete && (
            <IconBtn aria-label="Eliminar" onClick={onDelete}>
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#FF6B7D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
              </svg>
            </IconBtn>
          )}
        </div>
      </td>
    </tr>
  );
}

// ---------- estilos chicos ----------

function IconBtn({ children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      style={{
        width: 36,
        height: 36,
        border: 0,
        borderRadius: 8,
        background: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}

function chip(bg: string, border: string, color: string): React.CSSProperties {
  return {
    padding: '3px 9px',
    borderRadius: 999,
    background: bg,
    border: `1px solid ${border}`,
    color,
    fontSize: 12,
    fontWeight: 600,
  };
}

function th(width: number | undefined, padding: string): React.CSSProperties {
  return { padding, fontWeight: 600, width };
}

const buttonGhost: React.CSSProperties = {
  minHeight: 44,
  padding: '0 16px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  background: 'transparent',
  border: '1px solid #3F3F3F',
  borderRadius: 12,
  color: '#F5F5F5',
  fontFamily: 'Inter, sans-serif',
  fontWeight: 600,
  fontSize: 14,
  cursor: 'pointer',
};
const buttonRed: React.CSSProperties = {
  ...buttonGhost,
  background: '#D20F32',
  border: 0,
  color: '#fff',
  fontWeight: 700,
  textDecoration: 'none',
};
const selectStyle: React.CSSProperties = {
  minHeight: 40,
  padding: '0 12px',
  background: '#202020',
  border: '1px solid #2F2F2F',
  borderRadius: 10,
  color: '#F5F5F5',
  fontFamily: 'Inter, sans-serif',
  fontSize: 14,
};
