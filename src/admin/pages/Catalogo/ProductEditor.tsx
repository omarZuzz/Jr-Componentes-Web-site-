import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { adminProducts } from '../../../lib/api/products';
import type { ProductRow, ProductCategoryRow, BrandRow, Mode, ExtraSpec } from '../../../types/database';
import { TextField, TextArea, SelectField } from '../../components/Field';
import Switch from '../../components/Switch';
import RichTextEditor from '../../components/RichTextEditor';
import PhotoManager from './PhotoManager';
import { slugify, uniqueSlug } from '../../lib/slug';
import { sanitizeHtml } from '../../lib/sanitize';

type TabId = 'general' | 'especificaciones' | 'fotos' | 'documentos' | 'modalidades';

const schema = z.object({
  name: z.string().min(2, 'Mínimo 2 caracteres.').max(160, 'Máximo 160.'),
  model: z.string().max(120, 'Máximo 120.').optional().or(z.literal('')),
  slug: z
    .string()
    .min(2, 'Mínimo 2 caracteres.')
    .max(80, 'Máximo 80.')
    .regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones.'),
  category_id: z.string().min(1, 'Selecciona una categoría.'),
  brand_id: z.string().min(1, 'Selecciona una marca.'),
  short_description: z.string().max(160, 'Máximo 160.').optional().or(z.literal('')),
  long_description: z.string().optional().or(z.literal('')),
  modes: z
    .array(z.enum(['venta', 'arriendo']))
    .min(1, 'Debe estar al menos en Venta o Arriendo.'),
  torque_min_nm: z.coerce.number().min(0, 'Mayor o igual a 0.').nullable().or(z.literal('').transform(() => null)),
  torque_max_nm: z.coerce.number().min(0).nullable().or(z.literal('').transform(() => null)),
  drive_size: z.string().optional().or(z.literal('')),
  rpm: z.string().optional().or(z.literal('')),
  precision: z.string().optional().or(z.literal('')),
  weight_kg: z.coerce.number().min(0).nullable().or(z.literal('').transform(() => null)),
  actuation: z.string().optional().or(z.literal('')),
  safety_cert: z.string().optional().or(z.literal('')),
  calibration: z.string().optional().or(z.literal('')),
  dimensions: z.string().optional().or(z.literal('')),
  air_consumption: z.string().optional().or(z.literal('')),
  extra_specs: z.array(z.object({
    label: z.string().min(1, 'Requerido.'),
    value: z.string().min(1, 'Requerido.'),
  })),
  applications: z.string().optional().or(z.literal('')),
  includes: z.string().optional().or(z.literal('')),
  datasheet_path: z.string().nullable(),
  calibration_cert_path: z.string().nullable(),
  in_stock: z.boolean(),
  featured: z.boolean(),
  published: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export default function ProductEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === undefined || id === 'nuevo';

  const [products, setProducts] = useState<ProductRow[]>([]);
  const [brands, setBrands] = useState<BrandRow[]>([]);
  const [categories, setCategories] = useState<ProductCategoryRow[]>([]);
  const [existing, setExisting] = useState<ProductRow | null>(null);
  const [bootLoading, setBootLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setBootLoading(true);
    (async () => {
      try {
        const [ps, bs, cs, found] = await Promise.all([
          adminProducts.list(),
          adminProducts.brands(),
          adminProducts.categories(),
          isNew ? Promise.resolve(null) : adminProducts.getById(id!),
        ]);
        if (cancelled) return;
        setProducts(ps);
        setBrands(bs);
        setCategories(cs);
        setExisting(found ?? null);
        if (!isNew && !found) {
          toast.error('Equipo no encontrado.');
          navigate('/admin/catalogo', { replace: true });
        }
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : 'Error al cargar');
      } finally {
        if (!cancelled) setBootLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, isNew, navigate]);

  const initial: FormValues = useMemo(() => {
    if (existing) {
      return {
        name: existing.name,
        model: existing.model ?? '',
        slug: existing.slug,
        category_id: existing.category_id ?? '',
        brand_id: existing.brand_id ?? '',
        short_description: existing.short_description ?? '',
        long_description: existing.long_description ?? '',
        modes: [...existing.modes],
        torque_min_nm: existing.torque_min_nm,
        torque_max_nm: existing.torque_max_nm,
        drive_size: existing.drive_size ?? '',
        rpm: existing.rpm ?? '',
        precision: existing.precision ?? '',
        weight_kg: existing.weight_kg,
        actuation: existing.actuation ?? '',
        safety_cert: existing.safety_cert ?? '',
        calibration: existing.calibration ?? '',
        dimensions: existing.dimensions ?? '',
        air_consumption: existing.air_consumption ?? '',
        extra_specs: existing.extra_specs,
        applications: existing.applications.join('\n'),
        includes: existing.includes.join('\n'),
        datasheet_path: existing.datasheet_path,
        calibration_cert_path: existing.calibration_cert_path,
        in_stock: existing.in_stock,
        featured: existing.featured,
        published: existing.published,
      };
    }
    return {
      name: '',
      model: '',
      slug: '',
      category_id: categories[0]?.id ?? '',
      brand_id: brands[0]?.id ?? '',
      short_description: '',
      long_description: '',
      modes: ['venta'],
      torque_min_nm: null,
      torque_max_nm: null,
      drive_size: '',
      rpm: '',
      precision: '',
      weight_kg: null,
      actuation: '',
      safety_cert: '',
      calibration: '',
      dimensions: '',
      air_consumption: '',
      extra_specs: [],
      applications: '',
      includes: '',
      datasheet_path: null,
      calibration_cert_path: null,
      in_stock: true,
      featured: false,
      published: false,
    };
  }, [existing, brands, categories]);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial,
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'extra_specs' });

  // Cuando la carga async trae `existing`, repoblar el formulario con sus
  // valores (useForm sólo aplicó defaultValues en el primer render).
  useEffect(() => {
    if (!bootLoading) reset(initial);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bootLoading, existing?.id]);

  const [tab, setTab] = useState<TabId>('general');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(existing?.updated_at ?? null);

  useEffect(() => {
    if (existing?.updated_at) setLastSavedAt(existing.updated_at);
  }, [existing?.updated_at]);

  // Aviso de cambios sin guardar al salir.
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  // Autogeneracion de slug a partir del nombre mientras el usuario no lo toque.
  const slugTouched = useRef(false);
  const nameValue = watch('name');
  useEffect(() => {
    if (slugTouched.current) return;
    if (!nameValue) return;
    const taken = new Set(products.filter((p) => p.id !== existing?.id).map((p) => p.slug));
    setValue('slug', uniqueSlug(nameValue, taken), { shouldDirty: true });
  }, [nameValue, products, existing?.id, setValue]);

  async function onSave(values: FormValues) {
    const taken = new Set(products.filter((p) => p.id !== existing?.id).map((p) => p.slug));
    if (taken.has(values.slug)) {
      toast.error('Ese slug ya está en uso.');
      return;
    }
    const patch: Partial<ProductRow> = {
      name: values.name.trim(),
      model: values.model?.trim() || null,
      slug: values.slug,
      category_id: values.category_id,
      brand_id: values.brand_id,
      short_description: values.short_description?.trim() || null,
      long_description: values.long_description ? sanitizeHtml(values.long_description) : null,
      modes: values.modes as Mode[],
      torque_min_nm: values.torque_min_nm,
      torque_max_nm: values.torque_max_nm,
      drive_size: values.drive_size || null,
      rpm: values.rpm || null,
      precision: values.precision || null,
      weight_kg: values.weight_kg,
      actuation: values.actuation || null,
      safety_cert: values.safety_cert || null,
      calibration: values.calibration || null,
      dimensions: values.dimensions || null,
      air_consumption: values.air_consumption || null,
      extra_specs: values.extra_specs as ExtraSpec[],
      applications: splitLines(values.applications),
      includes: splitLines(values.includes),
      datasheet_path: values.datasheet_path,
      calibration_cert_path: values.calibration_cert_path,
      in_stock: values.in_stock,
      featured: values.featured,
      published: values.published,
      updated_at: new Date().toISOString(),
    };
    try {
      if (isNew) {
        const lastOrder = products.length > 0 ? products[products.length - 1].sort_order : 0;
        const created = await adminProducts.create({
          ...patch,
          sort_order: lastOrder + 10,
          created_at: new Date().toISOString(),
        } as Omit<ProductRow, 'id'>);
        setLastSavedAt(created.updated_at);
        reset(values);
        toast.success('Equipo creado');
        navigate(`/admin/catalogo/${created.id}`, { replace: true });
      } else {
        await adminProducts.update(existing!.id, patch);
        setLastSavedAt(patch.updated_at!);
        reset(values);
        toast.success('Cambios guardados');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar');
    }
  }

  const statusChip = watch('published')
    ? { label: 'Publicado', color: '#7DDC93', bg: 'rgba(125,220,147,0.12)', border: 'rgba(125,220,147,0.45)' }
    : { label: 'Borrador', color: '#FFD230', bg: 'rgba(255,210,48,0.12)', border: 'rgba(255,210,48,0.45)' };

  const slugValue = watch('slug');
  const shortDesc = watch('short_description') ?? '';

  if (bootLoading) {
    return <div style={{ padding: 20, color: '#A3A1A1' }}>Cargando equipo…</div>;
  }

  return (
    <form onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <div style={{ fontSize: 13, color: '#A3A1A1' }}>
            <Link to="/admin/catalogo" style={{ color: '#A3A1A1' }}>Catálogo</Link> /{' '}
            <span style={{ color: '#F5F5F5' }}>{isNew ? 'Nuevo equipo' : existing?.name}</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
            <h1 style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontWeight: 700, fontSize: 36, lineHeight: 1.05, color: '#fff' }}>
              {watch('name') || 'Nuevo equipo'}
            </h1>
            <span
              style={{
                padding: '3px 10px',
                borderRadius: 999,
                background: statusChip.bg,
                border: `1px solid ${statusChip.border}`,
                color: statusChip.color,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {statusChip.label}
            </span>
          </div>
          {lastSavedAt && (
            <span style={{ fontSize: 12, color: '#8F8D8D' }}>
              Último cambio {formatDistanceToNow(new Date(lastSavedAt), { addSuffix: true, locale: es })}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {!isNew && slugValue && (
            <a
              href={`/equipos/${slugValue}`}
              target="_blank"
              rel="noopener noreferrer"
              style={buttonGhost}
            >
              Vista previa
            </a>
          )}
          <button type="submit" style={buttonRed}>
            {isDirty ? 'Guardar cambios' : 'Guardado'}
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div role="tablist" aria-label="Secciones del equipo" style={{ display: 'flex', gap: 4, overflowX: 'auto', borderBottom: '1px solid #2F2F2F' }}>
        {(
          [
            ['general', 'General'],
            ['especificaciones', 'Especificaciones'],
            ['fotos', `Fotos${isNew ? ' (guarda primero)' : ''}`],
            ['documentos', 'Documentos'],
            ['modalidades', 'Venta y arriendo'],
          ] as const
        ).map(([tabId, label]) => {
          const on = tab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(tabId as TabId)}
              style={{
                padding: '10px 14px',
                background: 'transparent',
                border: 0,
                borderBottom: `2px solid ${on ? '#D20F32' : 'transparent'}`,
                color: on ? '#F5F5F5' : '#A3A1A1',
                fontFamily: 'Inter, sans-serif',
                fontSize: 14,
                fontWeight: on ? 700 : 500,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Contenido en 2 columnas (apilado en movil) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', gap: 22, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          {tab === 'general' && (
            <Panel>
              <Row>
                <TextField
                  label="Nombre"
                  requiredMark
                  error={errors.name?.message}
                  {...register('name')}
                />
                <TextField
                  label="Modelo"
                  error={errors.model?.message}
                  {...register('model')}
                />
              </Row>
              <Row>
                <SelectField label="Categoría" requiredMark error={errors.category_id?.message} {...register('category_id')}>
                  <option value="">—</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </SelectField>
                <SelectField label="Marca" requiredMark error={errors.brand_id?.message} {...register('brand_id')}>
                  <option value="">—</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </SelectField>
              </Row>
              <TextField
                label="URL pública"
                requiredMark
                hint={`jrcomponentes.cl/equipos/${slugValue || '…'}`}
                error={errors.slug?.message}
                {...register('slug', {
                  onChange: () => { slugTouched.current = true; },
                  setValueAs: (v) => slugify(String(v)),
                })}
              />
              <TextArea
                label="Descripción corta"
                hint="Aparece como subtítulo en la tarjeta del catálogo."
                counter={{ current: shortDesc.length, max: 160 }}
                error={errors.short_description?.message}
                {...register('short_description')}
              />
              <Controller
                control={control}
                name="long_description"
                render={({ field }) => (
                  <RichTextEditor
                    label="Descripción completa"
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    placeholder="Pega aquí la descripción detallada del equipo. Puedes usar negrita, cursiva, listas y enlaces."
                  />
                )}
              />
            </Panel>
          )}

          {tab === 'especificaciones' && (
            <Panel>
              <Row>
                <TextField label="Tamaño de dado (drive)" {...register('drive_size')} placeholder='Ej. 1"' />
                <TextField label="RPM / velocidad" {...register('rpm')} placeholder="Ej. 12 RPM" />
              </Row>
              <Row>
                <TextField label="Torque mínimo (Nm)" type="number" step="1" {...register('torque_min_nm')} />
                <TextField label="Torque máximo (Nm)" type="number" step="1" {...register('torque_max_nm')} />
              </Row>
              <Row>
                <TextField label="Precisión" {...register('precision')} placeholder="±3.0%" />
                <TextField label="Peso (kg)" type="number" step="0.1" {...register('weight_kg')} />
              </Row>
              <Row>
                <TextField label="Accionamiento" {...register('actuation')} />
                <TextField label="Certificación de seguridad" {...register('safety_cert')} />
              </Row>
              <Row>
                <TextField label="Calibración" {...register('calibration')} />
                <TextField label="Dimensiones" {...register('dimensions')} />
              </Row>
              <TextField label="Consumo de aire" {...register('air_consumption')} />

              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 14, color: '#B5B3B3', fontWeight: 700, letterSpacing: '0.04em' }}>
                    ESPECIFICACIONES EXTRA
                  </h3>
                  <button
                    type="button"
                    onClick={() => append({ label: '', value: '' })}
                    style={buttonGhost}
                  >
                    + Añadir fila
                  </button>
                </div>
                {fields.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 13, color: '#8F8D8D' }}>
                    Sin filas extra. Añade las que necesites (etiqueta + valor).
                  </p>
                ) : (
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {fields.map((f, i) => (
                      <li key={f.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) 44px', gap: 8, alignItems: 'start' }}>
                        <TextField placeholder="Etiqueta" {...register(`extra_specs.${i}.label` as const)} error={errors.extra_specs?.[i]?.label?.message} />
                        <TextField placeholder="Valor" {...register(`extra_specs.${i}.value` as const)} error={errors.extra_specs?.[i]?.value?.message} />
                        <button
                          type="button"
                          onClick={() => remove(i)}
                          aria-label="Quitar"
                          style={{ height: 44, border: '1px solid #3F3F3F', background: 'transparent', borderRadius: 10, color: '#FF6B7D', cursor: 'pointer' }}
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <TextArea label="Aplicaciones" hint="Una por línea." {...register('applications')} />
              <TextArea label="Incluye" hint="Una por línea." {...register('includes')} />
            </Panel>
          )}

          {tab === 'fotos' && (
            <Panel>
              {isNew ? (
                <p style={{ margin: 0, color: '#A3A1A1', fontSize: 14 }}>
                  Primero guarda el equipo para poder cargar fotos.
                </p>
              ) : (
                <PhotoManager productId={existing!.id} productName={existing!.name} />
              )}
            </Panel>
          )}

          {tab === 'documentos' && (
            <Panel>
              <Controller
                control={control}
                name="datasheet_path"
                render={({ field }) => (
                  <DocField
                    label="Ficha técnica (PDF)"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                control={control}
                name="calibration_cert_path"
                render={({ field }) => (
                  <DocField
                    label="Certificado de calibración (PDF)"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </Panel>
          )}

          {tab === 'modalidades' && (
            <Panel>
              <h3 style={{ margin: 0, fontSize: 14, color: '#B5B3B3', fontWeight: 700, letterSpacing: '0.04em' }}>
                MODALIDADES
              </h3>
              <p style={{ margin: 0, color: '#A3A1A1', fontSize: 13 }}>
                Al menos una debe estar activa.
              </p>
              <Controller
                control={control}
                name="modes"
                render={({ field }) => (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                    <ModeCheckbox
                      label="Venta"
                      description="Aparece en la pestaña Venta y en Todos."
                      checked={field.value.includes('venta')}
                      onChange={(on) => field.onChange(toggle(field.value, 'venta', on))}
                    />
                    <ModeCheckbox
                      label="Arriendo"
                      description="Aparece en la pestaña Arriendo y en Todos."
                      checked={field.value.includes('arriendo')}
                      onChange={(on) => field.onChange(toggle(field.value, 'arriendo', on))}
                    />
                    {errors.modes && (
                      <span role="alert" style={{ color: '#FF6B7D', fontSize: 12 }}>
                        {errors.modes.message}
                      </span>
                    )}
                  </div>
                )}
              />
            </Panel>
          )}
        </div>

        {/* Columna derecha */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Panel>
            <h3 style={{ margin: 0, fontSize: 14, color: '#B5B3B3', fontWeight: 700, letterSpacing: '0.04em' }}>ESTADO</h3>
            <Controller
              control={control}
              name="published"
              render={({ field }) => (
                <Switch checked={field.value} onChange={field.onChange} label={field.value ? 'Publicado' : 'Borrador'} />
              )}
            />
            <Controller
              control={control}
              name="featured"
              render={({ field }) => (
                <Switch checked={field.value} onChange={field.onChange} label={field.value ? 'Destacado' : 'Normal'} />
              )}
            />
            <Controller
              control={control}
              name="in_stock"
              render={({ field }) => (
                <Switch checked={field.value} onChange={field.onChange} label={field.value ? 'Con stock' : 'Sin stock'} />
              )}
            />
          </Panel>
          {!isNew && existing && (
            <Panel>
              <h3 style={{ margin: 0, fontSize: 14, color: '#B5B3B3', fontWeight: 700, letterSpacing: '0.04em' }}>FOTOS</h3>
              <p style={{ margin: 0, color: '#A3A1A1', fontSize: 13 }}>
                Gestiona la galería desde la pestaña Fotos.
              </p>
            </Panel>
          )}
        </aside>
      </div>
    </form>
  );
}

// ---------- helpers ----------

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <section
      style={{
        background: '#202020',
        border: '1px solid #2F2F2F',
        borderRadius: 16,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      {children}
    </section>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12 }}>
      {children}
    </div>
  );
}

function toggle(arr: Mode[], v: Mode, on: boolean): Mode[] {
  const s = new Set(arr);
  if (on) s.add(v); else s.delete(v);
  return [...s];
}

function ModeCheckbox({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 12, background: '#161616', border: `1px solid ${checked ? '#D20F32' : '#2F2F2F'}`, borderRadius: 12, cursor: 'pointer' }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ marginTop: 3 }}
      />
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontWeight: 700, color: '#fff' }}>{label}</span>
        <span style={{ fontSize: 12, color: '#A3A1A1' }}>{description}</span>
      </span>
    </label>
  );
}

function DocField({ label, value, onChange }: { label: string; value: string | null; onChange: (v: string | null) => void }) {
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== 'application/pdf') {
      toast.error('Debe ser un archivo PDF.');
      return;
    }
    if (f.size > 15 * 1024 * 1024) {
      toast.error('Máximo 15 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(f);
    e.target.value = '';
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: '#B5B3B3' }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        {value ? (
          <>
            <a href={value} target="_blank" rel="noopener noreferrer" style={{ color: '#FF6B7D', fontWeight: 600, fontSize: 13 }}>
              Abrir PDF cargado
            </a>
            <button
              type="button"
              onClick={() => onChange(null)}
              style={{ fontSize: 13, color: '#FF6B7D', background: 'transparent', border: '1px solid rgba(255,107,125,0.35)', borderRadius: 8, padding: '4px 10px', cursor: 'pointer' }}
            >
              Quitar
            </button>
          </>
        ) : (
          <label style={{ fontSize: 13, color: '#D6D4D4', cursor: 'pointer', border: '1px dashed #3A3A3A', borderRadius: 10, padding: '10px 14px' }}>
            Elegir archivo PDF
            <input type="file" accept="application/pdf" onChange={onFile} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />
          </label>
        )}
      </div>
    </div>
  );
}

function splitLines(v: string | undefined | null): string[] {
  return (v ?? '')
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

const buttonGhost: React.CSSProperties = {
  minHeight: 40,
  padding: '0 14px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  background: 'transparent',
  border: '1px solid #3F3F3F',
  borderRadius: 10,
  color: '#F5F5F5',
  fontFamily: 'Inter, sans-serif',
  fontWeight: 600,
  fontSize: 13,
  cursor: 'pointer',
  textDecoration: 'none',
};
const buttonRed: React.CSSProperties = {
  ...buttonGhost,
  background: '#D20F32',
  border: 0,
  color: '#fff',
  fontWeight: 700,
};
