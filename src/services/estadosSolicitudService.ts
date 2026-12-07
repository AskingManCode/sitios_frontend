import { apiClient } from './apiClient';
import { aRespuestaPaginada } from './listado';
import type { PaginatedResponse, PaginationParams } from './pagination';

export interface EstadoSolicitudApi {
  codigoEstado: string;
  nombre: string;
}

export async function listarEstadosSolicitud(signal?: AbortSignal): Promise<EstadoSolicitudApi[]> {
  const { data } = await apiClient.get<EstadoSolicitudApi[]>('/catalogos/estados-solicitud', {
    signal,
  });
  return data;
}

export async function listarEstadosSolicitudPaginado(
  params: PaginationParams,
  signal?: AbortSignal,
): Promise<PaginatedResponse<EstadoSolicitudApi>> {
  const { data } = await apiClient.get<
    EstadoSolicitudApi[] | PaginatedResponse<EstadoSolicitudApi>
  >('/catalogos/estados-solicitud/paginado', { params, signal });
  return aRespuestaPaginada(data, params);
}

export async function obtenerEstadoSolicitud(
  codigoEstado: string,
  signal?: AbortSignal,
): Promise<EstadoSolicitudApi> {
  const { data } = await apiClient.get<EstadoSolicitudApi>(
    `/catalogos/estados-solicitud/${encodeURIComponent(codigoEstado)}`,
    { signal },
  );
  return data;
}

export async function crearEstadoSolicitud(
  payload: EstadoSolicitudApi,
): Promise<EstadoSolicitudApi> {
  const { data } = await apiClient.post<EstadoSolicitudApi>('/catalogos/estados-solicitud', payload);
  return data;
}

export async function actualizarEstadoSolicitud(
  codigoEstado: string,
  payload: Pick<EstadoSolicitudApi, 'nombre'>,
): Promise<EstadoSolicitudApi> {
  const { data } = await apiClient.put<EstadoSolicitudApi>(
    `/catalogos/estados-solicitud/${encodeURIComponent(codigoEstado)}`,
    payload,
  );
  return data;
}

export async function eliminarEstadoSolicitud(codigoEstado: string): Promise<void> {
  await apiClient.delete(`/catalogos/estados-solicitud/${encodeURIComponent(codigoEstado)}`);
}
