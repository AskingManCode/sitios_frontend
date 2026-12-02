import { apiClient } from './apiClient';
import type { PaginatedResponse, PaginationParams } from './pagination';

export const ESTADOS_USUARIO = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
  BLOQUEADO: 'BLOQUEADO',
} as const;

export type CodigoEstadoUsuario = (typeof ESTADOS_USUARIO)[keyof typeof ESTADOS_USUARIO];

export interface UsuarioApi {
  idUsuario: number;
  nombreUsuario: string;
  nombreCompleto: string;
  correo: string;
  codigoEstado: CodigoEstadoUsuario;
  intentosFallidos?: number;
  fechaCreacion?: string;
  estado?: {
    codigoEstado?: string;
    nombre: string;
  } | null;
}

export type UsuariosPaginadosResponse = PaginatedResponse<UsuarioApi>;

export interface ListarUsuariosParams extends PaginationParams {
  busqueda?: string;
  estado?: string;
}

export interface CrearUsuarioPayload {
  nombreUsuario: string;
  nombreCompleto: string;
  correo: string;
  contrasena: string;
  codigoEstado?: CodigoEstadoUsuario;
}

export interface ActualizarUsuarioPayload {
  nombreCompleto?: string;
  correo?: string;
  contrasenaActual?: string;
  contrasena?: string;
  confirmarContrasena?: string;
}

export interface EliminarUsuarioResponse {
  mensaje: string;
  idUsuario: number;
}

/** GET /usuarios → listado paginado de usuarios. */
export async function listarUsuarios(
  params?: ListarUsuariosParams,
  signal?: AbortSignal,
): Promise<UsuariosPaginadosResponse> {
  const { data } = await apiClient.get<UsuariosPaginadosResponse>('/usuarios', { params, signal });
  return data;
}

/** GET /usuarios/:id → detalle de usuario por ID. */
export async function obtenerUsuarioPorId(id: number): Promise<UsuarioApi> {
  const { data } = await apiClient.get<UsuarioApi>(`/usuarios/${id}`);
  return data;
}

/** POST /usuarios → crea un nuevo usuario. */
export async function crearUsuario(payload: CrearUsuarioPayload): Promise<UsuarioApi> {
  const { data } = await apiClient.post<UsuarioApi>('/usuarios', payload);
  return data;
}

/** PUT /usuarios/:id → actualiza datos de usuario (y opcionalmente contraseña). */
export async function actualizarUsuario(
  id: number,
  payload: ActualizarUsuarioPayload,
): Promise<UsuarioApi> {
  const { data } = await apiClient.put<UsuarioApi>(`/usuarios/${id}`, payload);
  return data;
}

/** PATCH /usuarios/:id/estado → cambia el estado de un usuario. */
export async function cambiarEstadoUsuario(
  id: number,
  codigoEstado: CodigoEstadoUsuario,
): Promise<UsuarioApi> {
  const { data } = await apiClient.patch<UsuarioApi>(`/usuarios/${id}/estado`, {
    codigoEstado,
  });
  return data;
}

/** DELETE /usuarios/:id → elimina un usuario sin datos relacionados. */
export async function eliminarUsuario(id: number): Promise<EliminarUsuarioResponse> {
  const { data } = await apiClient.delete<EliminarUsuarioResponse>(`/usuarios/${id}`);
  return data;
}
