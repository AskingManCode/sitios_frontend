import { apiClient } from './apiClient';

export interface ReporteTareasUsuarioFiltros {
  idUsuario: number;
  mes: number;
  anio: number;
}

export interface TareaReporteUsuario {
  idTarea: number;
  fecha: string;
  solicitud: string;
  tituloSolicitud: string;
  descripcion: string;
  horasInvertidas: number;
}

export interface ReporteTareasUsuario {
  usuario: {
    idUsuario: number;
    nombreCompleto: string;
  };
  periodo: {
    mes: number;
    anio: number;
  };
  totalHoras: number;
  tareas: TareaReporteUsuario[];
}

// Consulta las tareas y el total de horas del usuario en el mes elegido.
export async function obtenerReporteTareasUsuario(
  params: ReporteTareasUsuarioFiltros,
  signal?: AbortSignal,
): Promise<ReporteTareasUsuario> {
  const { data } = await apiClient.get<ReporteTareasUsuario>(
    '/reportes/tareas-usuario',
    { params, signal },
  );

  return data;
}

export interface PeriodoReporte {
  mes: number;
  anio: number;
}

export interface FilaMontoMensual {
  idDesglose: number;
  consecutivoOficio: string;
  titulo: string;
  monto: number;
  iva: number;
  total: number;
}

export interface ReporteMontosMensuales {
  periodo: PeriodoReporte;
  totales: {
    sumaMonto: number;
    sumaIva: number;
    sumaTotal: number;
  };
  filas: FilaMontoMensual[];
}

// Consulta el detalle y los totales de facturación del mes seleccionado.
export async function obtenerReporteMontosMensuales(
  params: PeriodoReporte,
  signal?: AbortSignal,
): Promise<ReporteMontosMensuales> {
  const { data } = await apiClient.get<ReporteMontosMensuales>(
    '/reportes/montos-mensuales',
    { params, signal },
  );

  return data;
}
export interface ReporteTareasSolicitudFiltros {
  idSolicitud: number;
  mes: number;
  anio: number;
}

export interface TareaReporteSolicitud {
  idTarea: number;
  fecha: string;
  idUsuario?: number | null;
  usuario?: string | { nombreCompleto?: string } | null;
  nombreUsuario?: string | null;
  descripcion: string;
  solicitud?: string | null;
  tituloSolicitud?: string | null;
  horasInvertidas: number;
}

export interface ReporteTareasSolicitud {
  solicitud?: {
    idSolicitud: number;
    consecutivoOficio: string;
    titulo: string;
  };
  periodo?: PeriodoReporte;
  totalHoras?: number;
  tareas: TareaReporteSolicitud[];
}

export async function obtenerReporteTareasSolicitud(
  params: ReporteTareasSolicitudFiltros,
  signal?: AbortSignal,
): Promise<ReporteTareasSolicitud> {
  const { data } = await apiClient.get<ReporteTareasSolicitud>('/reportes/tareas-solicitud', {
    params,
    signal,
  });
  return data;
}
