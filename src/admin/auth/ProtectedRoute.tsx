import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdmin } from './AdminProvider';
import type { AdminRole } from './types';

/**
 * Bloquea el acceso si no hay sesion. Si se pasa `requireRole="admin"`,
 * tambien bloquea a los editores; en ese caso redirige al Resumen.
 */
export function ProtectedRoute({
  children,
  requireRole,
}: {
  children: ReactNode;
  requireRole?: AdminRole;
}) {
  const { status, session } = useAdmin();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#161616] flex items-center justify-center text-[#a3a1a1]">
        Cargando panel…
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (requireRole === 'admin' && session.user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}
