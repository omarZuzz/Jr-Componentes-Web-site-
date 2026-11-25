import type { ReactNode } from 'react';

type Props = {
  breadcrumb: { label: string; children: string }[];
  title: string;
  description?: string;
  actions?: ReactNode;
};

export default function PageHeader({ breadcrumb, title, description, actions }: Props) {
  return (
    <header style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: '#A3A1A1' }}>
          {breadcrumb.map((b, i) => (
            <span key={i}>
              {i > 0 && ' / '}
              <span style={{ color: i === breadcrumb.length - 1 ? '#F5F5F5' : '#A3A1A1' }}>
                {b.children}
              </span>
            </span>
          ))}
        </div>
        <h1 style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontWeight: 700, fontSize: 40, lineHeight: 1.05, color: '#fff' }}>
          {title}
        </h1>
        {description && (
          <p style={{ margin: 0, fontSize: 14, color: '#A3A1A1', maxWidth: 720 }}>{description}</p>
        )}
      </div>
      {actions && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{actions}</div>}
    </header>
  );
}

export const btnGhost: React.CSSProperties = {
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
  textDecoration: 'none',
};
export const btnRed: React.CSSProperties = {
  ...btnGhost,
  background: '#D20F32',
  border: 0,
  color: '#fff',
  fontWeight: 700,
};
