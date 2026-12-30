import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import PageHeader, { btnRed } from '../../components/PageHeader';
import { TextField, TextArea } from '../../components/Field';
import { adminSettings } from '../../../lib/api/settings';
import type { SiteSettingsRow } from '../../../types/database';

type FormValues = Omit<SiteSettingsRow, 'id' | 'updated_at'>;

export default function AjustesPage() {
  const [loaded, setLoaded] = useState(false);

  const { register, handleSubmit, reset, formState: { isDirty } } = useForm<FormValues>({
    defaultValues: {},
  });

  useEffect(() => {
    let alive = true;
    adminSettings.get().then((cur) => {
      if (!alive) return;
      reset(toForm(cur));
      setLoaded(true);
    }).catch((e) => toast.error(e instanceof Error ? e.message : 'No pudimos cargar los ajustes.'));
    return () => { alive = false; };
  }, [reset]);

  useEffect(() => {
    if (!isDirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [isDirty]);

  async function onSave(v: FormValues) {
    try {
      const next = await adminSettings.update({ ...v });
      reset(toForm(next));
      toast.success('Ajustes guardados');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos guardar.');
    }
  }

  if (!loaded) return <div style={{ color: '#A3A1A1', padding: 24 }}>Cargando…</div>;

  return (
    <form onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        breadcrumb={[{ label: 'Contenido', children: 'Contenido' }, { label: 'Textos y ajustes', children: 'Textos y ajustes' }]}
        title="Textos y ajustes"
        description="Datos de contacto, redes sociales y textos que aparecen en la landing."
        actions={<button type="submit" style={btnRed}>{isDirty ? 'Guardar cambios' : 'Guardado'}</button>}
      />

      <Panel title="CONTACTO">
        <Grid cols={2}>
          <TextField label="WhatsApp" placeholder="+56 9 XXXX XXXX" {...register('whatsapp')} />
          <TextField label="Teléfono" placeholder="+56 2 XXXX XXXX" {...register('phone')} />
          <TextField label="Correo de ventas" type="email" placeholder="ventas@jrcomponentes.cl" {...register('sales_email')} />
          <TextField label="Correo que recibe solicitudes" type="email" placeholder="solicitudes@jrcomponentes.cl" {...register('requests_email')} />
        </Grid>
      </Panel>

      <Panel title="REDES SOCIALES">
        <Grid cols={3}>
          <TextField label="Instagram URL" placeholder="https://instagram.com/…" {...register('instagram_url')} />
          <TextField label="Facebook URL" placeholder="https://facebook.com/…" {...register('facebook_url')} />
          <TextField label="LinkedIn URL" placeholder="https://linkedin.com/company/…" {...register('linkedin_url')} />
        </Grid>
      </Panel>

      <Panel title="TEXTOS DE LA LANDING">
        <Grid cols={2}>
          <TextField label="Tagline del hero" {...register('hero_tagline')} />
          <TextField label="Texto del botón del hero" {...register('hero_cta')} />
          <TextField label="Título de “Encuentra el equipo exacto”" {...register('finder_title')} />
          <TextField label="Título de aliados" {...register('allies_title')} />
        </Grid>
        <TextArea label="Subtítulo del buscador" {...register('finder_subtitle')} />
        <TextArea label="Frase del footer" {...register('footer_tagline')} />
      </Panel>
    </form>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ background: '#202020', border: '1px solid #2F2F2F', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 style={{ margin: 0, fontSize: 13, letterSpacing: '0.06em', fontWeight: 700, color: '#A3A1A1' }}>{title}</h2>
      {children}
    </section>
  );
}
function Grid({ cols, children }: { cols: number; children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${cols === 3 ? 220 : 260}px), 1fr))`, gap: 12 }}>
      {children}
    </div>
  );
}

function toForm(r: SiteSettingsRow): FormValues {
  const { id: _1, updated_at: _2, ...rest } = r;
  void _1; void _2;
  return rest;
}
