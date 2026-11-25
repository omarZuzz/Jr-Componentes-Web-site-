import { useState, type FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAdmin } from '../auth/AdminProvider';
import { DATA_SOURCE } from '../../lib/dataSource';
import { AuthError } from '../auth/types';

export default function LoginPage() {
  const { signIn, session } = useAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Si ya hay sesion, salir al Resumen.
  if (session) {
    navigate('/admin', { replace: true });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from.startsWith('/admin') ? from : '/admin', { replace: true });
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'No pudimos iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="jr-login-bg"
      style={{
        position: 'relative',
        minHeight: '100vh',
        backgroundImage: 'url(/assets/hero.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: '#161616',
        fontFamily: 'Inter, system-ui, sans-serif',
        color: '#F5F5F5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 16px',
        boxSizing: 'border-box',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(22,22,22,0.82) 0%, rgba(22,22,22,0.94) 100%)',
        }}
      />
      <main
        style={{
          position: 'relative',
          width: 'min(100%, 440px)',
          background: '#202020',
          border: '1px solid #3A3A3A',
          borderRadius: 24,
          padding: '40px 36px 32px',
          boxSizing: 'border-box',
          boxShadow: '0 30px 80px rgba(0,0,0,0.55)',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
          <img
            src="/assets/logo.png"
            alt="JR Componentes"
            style={{ width: 150, height: 82, objectFit: 'contain', display: 'block' }}
          />
          <h1 style={{ margin: 0, fontFamily: 'Antonio, sans-serif', fontWeight: 700, fontSize: 32, lineHeight: 1.1, color: '#fff' }}>
            Panel de administración
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: '#A3A1A1' }}>
            Ingresa con tu cuenta de JR Componentes.
          </p>
        </div>

        {DATA_SOURCE === 'mock' && (
          <div
            role="status"
            style={{
              background: 'rgba(255,210,48,0.08)',
              border: '1px dashed rgba(255,210,48,0.45)',
              borderRadius: 12,
              padding: '10px 12px',
              fontSize: 12,
              color: '#FFD230',
              lineHeight: 1.45,
            }}
          >
            <strong style={{ fontWeight: 700 }}>Modo demostración — datos locales.</strong>{' '}
            Usa <code>admin@demo.cl</code> o <code>editor@demo.cl</code> con
            la contraseña <code>demo1234</code>.
          </div>
        )}

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label htmlFor="lg-mail" style={{ fontSize: 13, fontWeight: 600, color: '#B5B3B3' }}>Correo</label>
            <input
              id="lg-mail"
              className="jr-lg-in"
              type="email"
              autoComplete="email"
              placeholder="nombre@jrcomponentes.cl"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <label htmlFor="lg-pass" style={{ fontSize: 13, fontWeight: 600, color: '#B5B3B3' }}>Contraseña</label>
              <span style={{ fontSize: 13, color: '#8F8D8D' }}>
                {DATA_SOURCE === 'mock' ? 'Reset no aplica en modo demo' : <a href="#" style={{ color: '#FF6B7D', fontWeight: 600 }}>¿La olvidaste?</a>}
              </span>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                id="lg-pass"
                className="jr-lg-in"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: 48 }}
              />
              <button
                type="button"
                aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onClick={() => setShowPass((v) => !v)}
                style={{
                  position: 'absolute',
                  right: 4,
                  top: 4,
                  width: 40,
                  height: 40,
                  border: 0,
                  borderRadius: 10,
                  background: 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A3A1A1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              aria-live="assertive"
              style={{
                margin: 0,
                padding: '10px 12px',
                borderRadius: 10,
                background: 'rgba(210,15,50,0.10)',
                border: '1px solid rgba(255,107,125,0.45)',
                color: '#FF6B7D',
                fontSize: 13,
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              minHeight: 52,
              marginTop: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#D20F32',
              border: 0,
              borderRadius: 12,
              color: '#fff',
              fontFamily: 'Antonio, sans-serif',
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: '0.03em',
              cursor: submitting ? 'progress' : 'pointer',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'INGRESANDO…' : 'INGRESAR'}
          </button>
        </form>

        <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: '#8F8D8D', textAlign: 'center' }}>
          Acceso solo para el equipo de JR Componentes. Las cuentas las crea un administrador.
        </p>
      </main>

      <style>{`
        .jr-lg-in {
          box-sizing: border-box;
          width: 100%;
          min-height: 48px;
          padding: 0 14px;
          background: #161616;
          border: 1px solid #3A3A3A;
          border-radius: 12px;
          color: #F5F5F5;
          font-family: Inter, sans-serif;
          font-size: 15px;
        }
        .jr-lg-in:focus { outline: none; border-color: #D20F32; }
        .jr-lg-in::placeholder { color: #8F8D8D; }
      `}</style>
    </div>
  );
}
