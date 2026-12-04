import { apiClient } from './apiClient';
import type { PaginatedResponse, PaginationParams } from './pagination';
import type { UsuarioApi } from './usuariosService';


export interface TareaApi {
  idTarea: number;
  idSolicitud: number;
  idUsuario: number;
  descripcion: string;
  fecha: string;
  horasInvertidas: number;
}

// Consulta las tareas de una solicitud con paginación.
export async function listarTareasPorSolicitud(
  idSolicitud: number,
  params: PaginationParams,
  signal?: AbortSignal,
): Promise<PaginatedResponse<TareaApi>> {
  const { data } = await apiClient.get<PaginatedResponse<TareaApi>>(
    `/tareas/solicitud/${idSolicitud}/paginado`,
    { params, signal },
  );

  return data;
}

export interface CrearTareaPayload {
  idSolicitud: number;
  descripcion: string;
  fecha: string;
  idUsuario?: number;
  horasInvertidas: number;
}

// Envía a la API los datos del formulario de nueva tarea.
export async function crearTarea(payload: CrearTareaPayload): Promise<void> {
  await apiClient.post('/tareas', payload);
}

type UsuarioParaTarea = Pick<UsuarioApi, 'idUsuario' | 'nombreCompleto'>;

// Carga los usuarios disponibles para asignar una tarea.
export async function listarUsuariosParaTareas(
  signal?: AbortSignal,
): Promise<UsuarioParaTarea[]> {
  const { data } = await apiClient.get<UsuarioParaTarea[]>(
    '/reportes/catalogos/usuarios',
    { signal },
  );

  return data;
}

type ActualizarTareaPayload = Omit<CrearTareaPayload, 'idSolicitud'>;

// Carga los datos actuales para rellenar el formulario de edición.
export async function obtenerTareaPorId(
  idTarea: number,
  signal?: AbortSignal,
): Promise<TareaApi> {
  const { data } = await apiClient.get<TareaApi>(`/tareas/${idTarea}`, { signal });
  return data;
}

// Guarda los cambios de la tarea indicada.
export async function actualizarTarea(
  idTarea: number,
  payload: ActualizarTareaPayload,
): Promise<void> {
  await apiClient.put(`/tareas/${idTarea}`, payload);
}

// Pide a la API eliminar la tarea indicada.
export async function eliminarTarea(idTarea: number): Promise<void> {
  await apiClient.delete(`/tareas/${idTarea}`);
}