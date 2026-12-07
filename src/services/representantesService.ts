import { apiClient } from './apiClient';

export interface RepresentanteApi {
  idRepresentante: number;
  nombre: string;
  email: string;
}

/** GET /representantes → lista los representantes disponibles para seleccionar en una solicitud. */
export async function listarRepresentantes(signal?: AbortSignal): Promise<RepresentanteApi[]> {
  const { data } = await apiClient.get<RepresentanteApi[]>('/representantes', { signal });
  return data;
}
