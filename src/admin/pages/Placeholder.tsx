// Stub reutilizable para las secciones del panel que vienen en fases
// posteriores. Deja el breadcrumb y el titulo igual que las paginas reales
// para que la navegacion ya se sienta completa.

type Props = {
  section: string;
  description: string;
  phase: string;
};

export default function Placeholder({ section, description, phase }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 13, color: '#A3A1A1' }}>
          Contenido / <span style={{ color: '#F5F5F5' }}>{section}</span>
        </div>
        <h1 style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontWeight: 700, fontSize: 40, lineHeight: 1.05, color: '#fff' }}>
          {section}
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: '#A3A1A1', maxWidth: 640 }}>{description}</p>
      </header>
      <div
        style={{
          background: '#202020',
          border: '1px dashed #2F2F2F',
          borderRadius: 16,
          padding: '48px 28px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          textAlign: 'center',
        }}
      >
        <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6E6D6D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        </svg>
        <p style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontSize: 22, color: '#fff' }}>En construcción</p>
        <p style={{ margin: 0, fontSize: 13, color: '#A3A1A1' }}>Se activa en la {phase}.</p>
      </div>
    </div>
  );
}
