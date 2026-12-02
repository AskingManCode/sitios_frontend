import { apiClient } from './apiClient';

export interface EstadoUsuario {
  codigoEstado: string;
  nombre: string;
  activo?: boolean;
  fechaCreacion?: string;
}

let estadosUsuarioCache: Promise<EstadoUsuario[]> | null = null;

/** GET /catalogos/estados-usuario → lista los estados de usuario activos (con caché en memoria). */
export async function listarEstadosUsuario(options?: { force?: boolean }): Promise<EstadoUsuario[]> {
  if (options?.force || !estadosUsuarioCache) {
    estadosUsuarioCache = apiClient
      .get<EstadoUsuario[]>('/catalogos/estados-usuario')
      .then(({ data }) => data)
      .catch((error) => {
        estadosUsuarioCache = null;
        throw error;
      });
  }
  return estadosUsuarioCache;
}

/** Limpia la caché en memoria de estados de usuario (por ejemplo al cerrar sesión). */
export function limpiarCacheEstadosUsuario(): void {
  estadosUsuarioCache = null;
}
