import { apiClient } from './apiClient';
import type { PaginatedResponse, PaginationParams } from './pagination';

export interface DesgloseApi {
  idDesglose: number;
  idSolicitud: number;
  mes: number;
  anio: number;
  horas: number;
  monto: number;
  iva: number;
  total: number;
  porcentajeCobro: number;
  observaciones?: string | null;
}

export type DesglosesPaginadosResponse = PaginatedResponse<DesgloseApi>;

export interface CrearDesglosePayload {
  mes: number;
  anio: number;
  horas: number;
  monto: number;
  porcentajeCobro?: number;
  observaciones?: string | null;
}

export interface ActualizarDesglosePayload {
  mes?: number;
  anio?: number;
  horas?: number;
  monto?: number;
  porcentajeCobro?: number;
  observaciones?: string | null;
}

export interface EliminarDesgloseResponse {
  mensaje: string;
  idDesglose?: number;
}

const PORCENTAJE_IVA = 0.13;

function normalizarDesglose(raw: DesgloseApi): DesgloseApi {
  return {
    ...raw,
    horas: Number(raw.horas),
    monto: Number(raw.monto),
    iva: Number(raw.iva),
    total: Number(raw.total),
    porcentajeCobro: Number(raw.porcentajeCobro),
  };
}

/** Calcula IVA (13% del monto) y Total (monto + IVA) con redondeo a 2 decimales. */
export function calcularTotalesDesglose(monto: number): { iva: number; total: number } {
  if (!Number.isFinite(monto) || monto <= 0) {
    return { iva: 0, total: 0 };
  }
  const montoNormalizado = Number(monto.toFixed(2));
  const iva = Number((montoNormalizado * PORCENTAJE_IVA).toFixed(2));
  const total = Number((montoNormalizado + iva).toFixed(2));
  return { iva, total };
}

/** GET /solicitudes/:idSolicitud/desgloses/paginado → listado paginado de desgloses. */
export async function listarDesglosesPorSolicitud(
  idSolicitud: number,
  params?: PaginationParams,
  signal?: AbortSignal,
): Promise<DesglosesPaginadosResponse> {
  const { data } = await apiClient.get<DesglosesPaginadosResponse>(
    `/solicitudes/${idSolicitud}/desgloses/paginado`,
    { params, signal },
  );
  return {
    ...data,
    items: (data.items ?? []).map(normalizarDesglose),
  };
}

/** GET /solicitudes/:idSolicitud/desgloses/:idDesglose → detalle de un desglose. */
export async function obtenerDesglosePorId(
  idSolicitud: number,
  idDesglose: number,
  signal?: AbortSignal,
): Promise<DesgloseApi> {
  const { data } = await apiClient.get<DesgloseApi>(
    `/solicitudes/${idSolicitud}/desgloses/${idDesglose}`,
    { signal },
  );
  return normalizarDesglose(data);
}

/** POST /solicitudes/:idSolicitud/desgloses → crea un desglose para la solicitud. */
export async function crearDesglose(
  idSolicitud: number,
  payload: CrearDesglosePayload,
): Promise<DesgloseApi> {
  const { data } = await apiClient.post<DesgloseApi>(
    `/solicitudes/${idSolicitud}/desgloses`,
    payload,
  );
  return normalizarDesglose(data);
}

/** PUT /solicitudes/:idSolicitud/desgloses/:idDesglose → actualiza un desglose existente. */
export async function actualizarDesglose(
  idSolicitud: number,
  idDesglose: number,
  payload: ActualizarDesglosePayload,
): Promise<DesgloseApi> {
  const { data } = await apiClient.put<DesgloseApi>(
    `/solicitudes/${idSolicitud}/desgloses/${idDesglose}`,
    payload,
  );
  return normalizarDesglose(data);
}

/** DELETE /solicitudes/:idSolicitud/desgloses/:idDesglose → elimina un desglose sin relaciones. */
export async function eliminarDesglose(
  idSolicitud: number,
  idDesglose: number,
): Promise<EliminarDesgloseResponse> {
  const { data } = await apiClient.delete<EliminarDesgloseResponse>(
    `/solicitudes/${idSolicitud}/desgloses/${idDesglose}`,
  );
  return data;
}
