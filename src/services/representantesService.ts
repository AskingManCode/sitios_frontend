import { apiClient } from './apiClient';
import { aRespuestaPaginada } from './listado';
import type { PaginatedResponse, PaginationParams } from './pagination';

export interface RepresentanteApi {
  idRepresentante: number;
  nombre: string;
  email: string;
}

export interface RepresentantePayload {
  nombre: string;
  email: string;
}

export async function listarRepresentantes(signal?: AbortSignal): Promise<RepresentanteApi[]> {
  const { data } = await apiClient.get<RepresentanteApi[]>('/representantes', { signal });
  return data;
}

export async function listarRepresentantesPaginado(
  params: PaginationParams,
  signal?: AbortSignal,
): Promise<PaginatedResponse<RepresentanteApi>> {
  const { data } = await apiClient.get<RepresentanteApi[] | PaginatedResponse<RepresentanteApi>>(
    '/representantes/paginado',
    { params, signal },
  );
  return aRespuestaPaginada(data, params);
}

export async function obtenerRepresentantePorId(
  id: number,
  signal?: AbortSignal,
): Promise<RepresentanteApi> {
  const { data } = await apiClient.get<RepresentanteApi>(`/representantes/${id}`, { signal });
  return data;
}

export async function crearRepresentante(payload: RepresentantePayload): Promise<RepresentanteApi> {
  const { data } = await apiClient.post<RepresentanteApi>('/representantes', payload);
  return data;
}

export async function actualizarRepresentante(
  id: number,
  payload: RepresentantePayload,
): Promise<RepresentanteApi> {
  const { data } = await apiClient.put<RepresentanteApi>(`/representantes/${id}`, payload);
  return data;
}

export async function eliminarRepresentante(id: number): Promise<void> {
  await apiClient.delete(`/representantes/${id}`);
}
