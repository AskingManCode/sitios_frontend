import { apiClient } from './apiClient';
import type { PaginatedResponse, PaginationParams } from './pagination';

export interface SemaforoSolicitud {
  color: string;
  descripcion: string;
}

export interface SolicitudApi {
  idSolicitud: number;
  consecutivoOficio: string;
  documentoRespuesta?: string | null;
  documentoInicio?: string | null;
  titulo: string;
  descripcion?: string | null;
  idRepresentante: number;
  observaciones?: string | null;
  codigoEstado: string;
  fechaIngreso: string;
  fechaRespuesta?: string | null;
  fechaInicio?: string | null;
  representante?: {
    idRepresentante: number;
    nombre: string;
  } | null;
  estado?: {
    codigoEstado?: string;
    nombre: string;
  } | null;
  semaforo?: SemaforoSolicitud;
}

export type SolicitudListado = SolicitudApi;

export type SolicitudesPaginadasResponse = PaginatedResponse<SolicitudApi>;

export interface CrearSolicitudPayload {
  consecutivoOficio: string;
  titulo: string;
  idRepresentante: number;
  fechaIngreso: string;
  descripcion?: string | null;
  observaciones?: string | null;
  fechaRespuesta?: string | null;
  fechaInicio?: string | null;
  documentoInicio?: string | null;
  documentoRespuesta?: string | null;
}

export interface ActualizarSolicitudPayload {
  consecutivoOficio?: string;
  titulo?: string;
  descripcion?: string | null;
  idRepresentante?: number;
  observaciones?: string | null;
  codigoEstado?: string;
  fechaIngreso?: string;
  fechaRespuesta?: string | null;
  fechaInicio?: string | null;
  documentoInicio?: string | null;
  documentoRespuesta?: string | null;
}

export interface EliminarSolicitudResponse {
  mensaje: string;
  idSolicitud: number;
}

/** GET /solicitudes → listado paginado de solicitudes. */
export async function listarSolicitudes(
  params?: PaginationParams,
  signal?: AbortSignal,
): Promise<SolicitudesPaginadasResponse> {
  const { data } = await apiClient.get<SolicitudesPaginadasResponse>('/solicitudes', {
    params,
    signal,
  });
  return data;
}

/** GET /solicitudes/:id → detalle de una solicitud por ID. */
export async function obtenerSolicitudPorId(
  id: number,
  signal?: AbortSignal,
): Promise<SolicitudApi> {
  const { data } = await apiClient.get<SolicitudApi>(`/solicitudes/${id}`, { signal });
  return data;
}

/** POST /solicitudes → crea una nueva solicitud (estado inicial "Nueva"). */
export async function crearSolicitud(payload: CrearSolicitudPayload): Promise<SolicitudApi> {
  const { data } = await apiClient.post<SolicitudApi>('/solicitudes', payload);
  return data;
}

/** PUT /solicitudes/:id → actualiza una solicitud existente. */
export async function actualizarSolicitud(
  id: number,
  payload: ActualizarSolicitudPayload,
): Promise<SolicitudApi> {
  const { data } = await apiClient.put<SolicitudApi>(`/solicitudes/${id}`, payload);
  return data;
}

/** DELETE /solicitudes/:id → elimina una solicitud sin datos relacionados. */
export async function eliminarSolicitud(id: number): Promise<EliminarSolicitudResponse> {
  const { data } = await apiClient.delete<EliminarSolicitudResponse>(`/solicitudes/${id}`);
  return data;
}
