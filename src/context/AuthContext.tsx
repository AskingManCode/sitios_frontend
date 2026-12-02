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
import { limpiarCacheEstadosUsuario } from '../services/estadosUsuarioService';
import {
  clearStoredSession,
  getStoredSession,
  saveStoredSession,
  updateStoredSessionUser,
  type UsuarioSesion,
} from '../utils/authStorage';

interface AuthContextValue {
  /** Usuario autenticado (idUsuario, nombreUsuario, nombreCompleto, correo, codigoEstado) o `null`. */
  usuario: UsuarioSesion | null;
  /** Nombre legible para mostrar en Topbar y Bienvenida. */
  nombreVisible: string;
  estaAutenticado: boolean;
  /** `true` mientras se valida la sesión guardada contra `/auth/perfil`. */
  cargandoSesion: boolean;
  /** Último motivo de cierre forzado (p. ej. sesión expirada), para mostrar en Login. */
  motivoCierre: string | null;
  /** Indica si el último cierre de sesión fue manual para evitar el aviso de ruta protegida. */
  omitirAvisoRedireccion: boolean;
  login: (nombreUsuario: string, contrasena: string) => Promise<UsuarioSesion>;
  logout: (options?: { omitirAviso?: boolean }) => void;
  limpiarMotivoCierre: () => void;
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
    () => getStoredSession()?.usuario ?? null,
  );
  const [cargandoSesion, setCargandoSesion] = useState<boolean>(() => getStoredSession() !== null);
  const [motivoCierre, setMotivoCierre] = useState<string | null>(null);
  const [omitirAvisoRedireccion, setOmitirAvisoRedireccion] = useState(false);

  const logout = useCallback((options?: { omitirAviso?: boolean }) => {
    clearStoredSession();
    limpiarCacheEstadosUsuario();
    setOmitirAvisoRedireccion(Boolean(options?.omitirAviso));
    setUsuario(null);
  }, []);

  const limpiarMotivoCierre = useCallback(() => {
    setMotivoCierre(null);
  }, []);

  const refrescarPerfil = useCallback(async () => {
    const perfil = await authService.obtenerPerfil();
    updateStoredSessionUser(perfil);
    setUsuario(perfil);
  }, []);

  // Valida la sesión guardada al iniciar la app.
  useEffect(() => {
    if (!getStoredSession()) {
      setCargandoSesion(false);
      return;
    }
    refrescarPerfil()
      .catch(() => logout())
      .finally(() => setCargandoSesion(false));
  }, [refrescarPerfil, logout]);

  // Cierre forzado cuando el API responde 401.
  useEffect(() => {
    const handler = () => {
      limpiarCacheEstadosUsuario();
      setOmitirAvisoRedireccion(false);
      setMotivoCierre(MENSAJE_SESION_EXPIRADA);
      setUsuario(null);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handler);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handler);
  }, []);

  const login = useCallback(async (nombreUsuario: string, contrasena: string) => {
    const sesion = await authService.login({ nombreUsuario, contrasena });
    saveStoredSession(sesion);
    setOmitirAvisoRedireccion(false);
    setMotivoCierre(null);
    setUsuario(sesion.usuario);
    return sesion.usuario;
  }, []);

  const nombreVisible = usuario?.nombreCompleto || usuario?.nombreUsuario || 'Usuario';

  const value = useMemo<AuthContextValue>(
    () => ({
      usuario,
      nombreVisible,
      estaAutenticado: usuario !== null,
      cargandoSesion,
      motivoCierre,
      omitirAvisoRedireccion,
      login,
      logout,
      limpiarMotivoCierre,
      refrescarPerfil,
    }),
    [
      usuario,
      nombreVisible,
      cargandoSesion,
      motivoCierre,
      omitirAvisoRedireccion,
      login,
      logout,
      limpiarMotivoCierre,
      refrescarPerfil,
    ],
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
