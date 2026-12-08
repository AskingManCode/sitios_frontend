import { useEffect, useState, type FormEvent } from 'react';
import {
  DataTable,
  FormField,
  FormSelectField,
  PageHeaderCard,
  SectionCard,
  type DataTableColumn,
} from '../../../components/common';
import type { SelectOption } from '../../../components/common/forms/FormSelectField';
import { useNotification } from '../../../context/NotificationContext';
import {
  obtenerReporteTareasSolicitud,
  type ReporteTareasSolicitud,
  type TareaReporteSolicitud,
} from '../../../services/reportesService';
import { listarSolicitudes, type SolicitudListado } from '../../../services/solicitudesService';

const meses = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
].map((label, indice) => ({ value: String(indice + 1), label }));

function nombreUsuario(tarea: TareaReporteSolicitud): string {
  if (typeof tarea.usuario === 'string' && tarea.usuario) return tarea.usuario;
  if (tarea.usuario && typeof tarea.usuario === 'object' && tarea.usuario.nombreCompleto) {
    return tarea.usuario.nombreCompleto;
  }
  if (tarea.nombreUsuario) return tarea.nombreUsuario;
  if (tarea.idUsuario) return `Usuario ${tarea.idUsuario}`;
  return 'Sin asignar';
}

const formatoHoras = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function ReporteTareasSolicitudIndex() {
  const { showMessage, notifyApiError } = useNotification();
  const [catalogoSolicitudes, setCatalogoSolicitudes] = useState<SolicitudListado[]>([]);
  const [solicitudReporte, setSolicitudReporte] = useState<SolicitudListado | null>(null);
  const [idSolicitud, setIdSolicitud] = useState('');
  const [mes, setMes] = useState('');
  const [anio, setAnio] = useState(String(new Date().getFullYear()));
  const [generando, setGenerando] = useState(false);
  const [reporte, setReporte] = useState<ReporteTareasSolicitud | null>(null);
  const [tituloReporte, setTituloReporte] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    listarSolicitudes({ pagina: 1, limite: 100 }, controller.signal)
      .then((respuesta) => {
        if (controller.signal.aborted) return;
        setCatalogoSolicitudes(respuesta.items ?? []);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          notifyApiError(error, 'No se pudieron cargar las solicitudes.');
        }
      });

    return () => controller.abort();
  }, [notifyApiError]);

  async function generarReporte(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (generando) return;

    if (!idSolicitud || !mes || !anio.trim()) {
      showMessage('Complete todos los campos obligatorios marcados con *.', 'Validación');
      return;
    }

    setGenerando(true);
    setReporte(null);

    const solicitudSeleccionada =
      catalogoSolicitudes.find((solicitud) => String(solicitud.idSolicitud) === idSolicitud) ?? null;
    const etiquetaSolicitud = solicitudSeleccionada
      ? `${solicitudSeleccionada.consecutivoOficio} - ${solicitudSeleccionada.titulo}`
      : 'Solicitud';
    const etiquetaMes = meses.find((opcion) => opcion.value === mes)?.label ?? mes;

    try {
      setReporte(
        await obtenerReporteTareasSolicitud({
          idSolicitud: Number(idSolicitud),
          mes: Number(mes),
          anio: Number(anio),
        }),
      );
      setSolicitudReporte(solicitudSeleccionada);
      setTituloReporte(`${etiquetaSolicitud} · ${etiquetaMes} de ${anio}`);
    } catch (error) {
      notifyApiError(error, 'No se pudo generar el reporte de tareas por solicitud.');
    } finally {
      setGenerando(false);
    }
  }

  const solicitudes: SelectOption[] = catalogoSolicitudes.map((solicitud) => ({
    value: String(solicitud.idSolicitud),
    label: `${solicitud.consecutivoOficio} - ${solicitud.titulo}`,
  }));

  const columnas: DataTableColumn<TareaReporteSolicitud>[] = [
    { key: 'usuario', header: 'Usuario', render: nombreUsuario },
    {
      key: 'fecha',
      header: 'Fecha',
      render: (tarea) => tarea.fecha.slice(0, 10).split('-').reverse().join('/'),
    },
    { key: 'descripcion', header: 'Descripción', render: (tarea) => tarea.descripcion },
    {
      key: 'horas',
      header: 'Horas invertidas',
      render: (tarea) => formatoHoras.format(tarea.horasInvertidas),
    },
    {
      key: 'oficio',
      header: 'Consecutivo del oficio',
      render: (tarea) =>
        tarea.solicitud ??
        reporte?.solicitud?.consecutivoOficio ??
        solicitudReporte?.consecutivoOficio,
    },
    {
      key: 'titulo',
      header: 'Título de la solicitud',
      render: (tarea) =>
        tarea.tituloSolicitud ?? reporte?.solicitud?.titulo ?? solicitudReporte?.titulo,
    },
  ];

  const tareas = reporte?.tareas ?? [];
  const totalHoras = reporte?.totalHoras ?? 0;

  return (
    <>
      <PageHeaderCard title="Reporte de tareas por solicitud" />

      <SectionCard title="Filtros del reporte" headerVariant="divider" className="mb-4">
        <form onSubmit={generarReporte} noValidate>
          <div className="row g-3">
            <FormSelectField
              id="idSolicitud"
              name="idSolicitud"
              label="Solicitud"
              value={idSolicitud}
              onChange={(event) => setIdSolicitud(event.target.value)}
              options={solicitudes}
              placeholderOption="Seleccione una solicitud"
              colClassName="col-md-4"
              required
              disabled={generando || solicitudes.length === 0}
            />
            <FormSelectField
              id="mes"
              name="mes"
              label="Mes"
              value={mes}
              onChange={(event) => setMes(event.target.value)}
              options={meses}
              placeholderOption="Seleccione un mes"
              colClassName="col-md-4"
              required
              disabled={generando}
            />
            <FormField
              id="anio"
              name="anio"
              label="Año"
              type="number"
              value={anio}
              onChange={(event) => setAnio(event.target.value)}
              colClassName="col-md-4"
              required
              disabled={generando}
            />
          </div>

          <button
            type="submit"
            className="btn btn-sm btn-nuevo mt-3"
            disabled={generando || solicitudes.length === 0}
          >
            {generando ? 'Generando...' : 'Generar reporte'}
          </button>
        </form>
      </SectionCard>

      {reporte && (
        <SectionCard title={tituloReporte} bodyClassName="p-0">
          <DataTable
            columns={columnas}
            data={tareas}
            rowKey={(tarea) => tarea.idTarea}
            fixedRows={0}
            emptyMessage="No hay tareas para la solicitud y el período seleccionados."
          />

          <p className="text-end fw-bold border-top p-3 mb-0">
            Total de horas invertidas: {formatoHoras.format(totalHoras)}
          </p>
        </SectionCard>
      )}
    </>
  );
}
