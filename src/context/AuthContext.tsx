import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import * as authService from '../services/authService';
import { SESSION_EXPIRED_EVENT } from '../services/apiClient';
import {
  clearSesion,
  getSesion,
  saveSesion,
  updateUsuarioSesion,
  type UsuarioSesion,
} from '../utils/authStorage';

interface AuthContextValue {
  /** Usuario autenticado (idUsuario, nombreUsuario, nombreCompleto, correo, codigoEstado) o `null`. */
  usuario: UsuarioSesion | null;
  isAuthenticated: boolean;
  /** `true` mientras se valida la sesión guardada contra `/auth/perfil`. */
  isLoading: boolean;
  /** Último motivo de cierre forzado (p. ej. sesión expirada), para mostrar en Login. */
  motivoCierre: string | null;
  /** Indica si el último cierre de sesión fue manual para evitar el aviso de ruta protegida. */
  omitirAvisoRedirect: boolean;
  login: (nombreUsuario: string, contrasena: string) => Promise<UsuarioSesion>;
  logout: (options?: { omitirAviso?: boolean }) => void;
  /** Recarga los datos del usuario autenticado desde el API. */
  refrescarPerfil: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const MENSAJE_SESION_EXPIRADA = 'Su sesión ha expirado. Inicie sesión nuevamente.';

/**
 * Proveedor global de autenticación (HU USR1).
 * Expone los datos del usuario autenticado para cualquier pantalla mediante `useAuth()`.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(
    () => getSesion()?.usuario ?? null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(() => getSesion() !== null);
  const [motivoCierre, setMotivoCierre] = useState<string | null>(null);
  const [omitirAvisoRedirect, setOmitirAvisoRedirect] = useState(false);

  const logout = useCallback((options?: { omitirAviso?: boolean }) => {
    clearSesion();
    setOmitirAvisoRedirect(Boolean(options?.omitirAviso));
    setUsuario(null);
  }, []);

  const refrescarPerfil = useCallback(async () => {
    const perfil = await authService.obtenerPerfil();
    updateUsuarioSesion(perfil);
    setUsuario(perfil);
  }, []);

  // Valida la sesión guardada al iniciar la app.
  useEffect(() => {
    if (!getSesion()) {
      setIsLoading(false);
      return;
    }
    refrescarPerfil()
      .catch(() => logout())
      .finally(() => setIsLoading(false));
  }, [refrescarPerfil, logout]);

  // Cierre forzado cuando el API responde 401.
  useEffect(() => {
    const handler = () => {
      setOmitirAvisoRedirect(false);
      setMotivoCierre(MENSAJE_SESION_EXPIRADA);
      setUsuario(null);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handler);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handler);
  }, []);

  const login = useCallback(async (nombreUsuario: string, contrasena: string) => {
    const sesion = await authService.login({ nombreUsuario, contrasena });
    saveSesion(sesion);
    setOmitirAvisoRedirect(false);
    setMotivoCierre(null);
    setUsuario(sesion.usuario);
    return sesion.usuario;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      usuario,
      isAuthenticated: usuario !== null,
      isLoading,
      motivoCierre,
      omitirAvisoRedirect,
      login,
      logout,
      refrescarPerfil,
    }),
    [usuario, isLoading, motivoCierre, omitirAvisoRedirect, login, logout, refrescarPerfil],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Hook para acceder al usuario autenticado y a las acciones de sesión. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
  }
  return ctx;
}
