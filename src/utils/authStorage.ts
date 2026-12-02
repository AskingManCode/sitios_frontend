import type { SesionGuardada, UsuarioSesion } from '../services/authService';

export type { SesionGuardada, UsuarioSesion };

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

export function getStoredSession(): SesionGuardada | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as SesionGuardada;
    if (!session?.accessToken || !session?.usuario || isTokenExpired(session.accessToken)) {
      clearStoredSession();
      return null;
    }
    return session;
  } catch {
    clearStoredSession();
    return null;
  }
}

export function getAccessToken(): string | null {
  return getStoredSession()?.accessToken ?? null;
}

export function saveStoredSession(session: SesionGuardada): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function updateStoredSessionUser(usuario: UsuarioSesion): void {
  const current = getStoredSession();
  if (current) saveStoredSession({ ...current, usuario });
}

export function clearStoredSession(): void {
  sessionStorage.removeItem(STORAGE_KEY);
}
