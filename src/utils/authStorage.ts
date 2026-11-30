/**
 * Persistencia de la sesión autenticada.
 *
 * Se usa `sessionStorage` (no `localStorage`) para replicar la semántica de
 * `HttpContext.Session` del legado C#: la sesión muere al cerrar la pestaña/navegador
 * y no se comparte entre pestañas. Nunca se almacena la contraseña.
 */

export interface UsuarioSesion {
  idUsuario: number;
  nombreUsuario: string;
  nombreCompleto: string;
  correo: string;
  codigoEstado: string;
}

export interface SesionGuardada {
  accessToken: string;
  usuario: UsuarioSesion;
}

const STORAGE_KEY = 'publicasa.session';

/** Decodifica el payload del JWT (sin validar firma; la valida el backend). */
function decodeJwtPayload(token: string): { exp?: number } | null {
  try {
    const base64 = token.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/');
    if (!base64) return null;
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join(''),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** Indica si el token está expirado (o es inválido). Margen de 10 s. */
export function isTokenExpired(token: string): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload) return true;
  if (typeof payload.exp !== 'number') return false;
  return payload.exp * 1000 <= Date.now() + 10_000;
}

export function getSesion(): SesionGuardada | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const sesion = JSON.parse(raw) as SesionGuardada;
    if (!sesion?.accessToken || !sesion?.usuario || isTokenExpired(sesion.accessToken)) {
      clearSesion();
      return null;
    }
    return sesion;
  } catch {
    clearSesion();
    return null;
  }
}

export function getAccessToken(): string | null {
  return getSesion()?.accessToken ?? null;
}

export function saveSesion(sesion: SesionGuardada): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sesion));
}

export function updateUsuarioSesion(usuario: UsuarioSesion): void {
  const actual = getSesion();
  if (actual) saveSesion({ ...actual, usuario });
}

export function clearSesion(): void {
  sessionStorage.removeItem(STORAGE_KEY);
}
