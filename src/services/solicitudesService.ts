import { apiClient } from './apiClient';
import type { PaginatedResponse, PaginationParams } from './pagination';

export interface SolicitudListado {
  idSolicitud: number;
  consecutivoOficio: string;
  titulo: string;
}

// Consulta las solicitudes paginadas para mostrar el acceso a sus tareas.
export async function listarSolicitudes(
  params: PaginationParams,
  signal?: AbortSignal,
): Promise<PaginatedResponse<SolicitudListado>> {
  const { data } = await apiClient.get<PaginatedResponse<SolicitudListado>>(
    '/solicitudes',
    { params, signal },
  );

  return data;
}