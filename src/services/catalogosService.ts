import { apiClient } from './apiClient';

export interface EstadoUsuario {
  codigoEstado: string;
  nombre: string;
  activo?: boolean;
  fechaCreacion?: string;
}

/** GET /catalogos/estados-usuario → lista los estados de usuario activos. */
export async function listarEstadosUsuario(): Promise<EstadoUsuario[]> {
  const { data } = await apiClient.get<EstadoUsuario[]>('/catalogos/estados-usuario');
  return data;
}
