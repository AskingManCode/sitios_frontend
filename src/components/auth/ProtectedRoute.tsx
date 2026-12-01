import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const MENSAJE_INICIO_SESION_REQUERIDO =
  'Por favor inicie sesión para utilizar el sistema';

/**
 * Protege rutas privadas (equivalente a `PageModelAutenticado` del legado).
 * Si no hay sesión, redirige a `/login` recordando la ruta solicitada y mostrando el aviso.
 */
export function ProtectedRoute({ children }: { children?: ReactNode }) {
  const { isAuthenticated, isLoading, omitirAvisoRedirect } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const routeState = location.state as { fromNotFound?: boolean } | null;
    const requiereAviso =
      !omitirAvisoRedirect &&
      (location.pathname !== '/' || Boolean(routeState?.fromNotFound));

    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: omitirAvisoRedirect ? '/' : location.pathname,
          ...(requiereAviso ? { mensaje: MENSAJE_INICIO_SESION_REQUERIDO } : {}),
        }}
      />
    );
  }

  return children ? <>{children}</> : <Outlet />;
}
