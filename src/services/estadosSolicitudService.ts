import { apiClient } from './apiClient';

export interface EstadoSolicitudApi {
  codigoEstado: string;
  nombre: string;
}

/** GET /catalogos/estados-solicitud → lista los estados de solicitud disponibles. */
export async function listarEstadosSolicitud(signal?: AbortSignal): Promise<EstadoSolicitudApi[]> {
  const { data } = await apiClient.get<EstadoSolicitudApi[]>('/catalogos/estados-solicitud', {
    signal,
  });
  return data;
}
