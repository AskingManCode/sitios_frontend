import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ActionIconButton,
  ConfirmDeleteModal,
  DataTable,
  PageHeaderCard,
  PaginationBar,
  SectionCard,
  type DataTableColumn,
} from '../../../components/common';
import { useNotification } from '../../../context/NotificationContext';
import { usePaginatedList } from '../../../hooks/usePaginatedList';
import {
  createRouteNotificationState,
  useRouteNotification,
} from '../../../hooks/useRouteNotification';
import {
  eliminarDesglose,
  listarDesglosesPorSolicitud,
  type DesgloseApi,
} from '../../../services/desglosesService';
import {
  obtenerSolicitudPorId,
  type SolicitudApi,
} from '../../../services/solicitudesService';
import {
  getApiErrorMessage,
  getApiErrorTitle,
  isApiRequestCanceled,
} from '../../../utils/apiError';
import '../../../styles/solicitudes.css';

const REGISTROS_POR_PAGINA = 10;

const NOMBRES_MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const formatoDecimal = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function obtenerNombreMes(mes: number): string {
  return NOMBRES_MESES[mes - 1] ?? String(mes);
}

function ListadoDesgloses({ idSolicitud }: { idSolicitud: number }) {
  const { showMessage, notifyApiError } = useNotification();
  const navigate = useNavigate();
  const [solicitud, setSolicitud] = useState<SolicitudApi | null>(null);
  const [desgloseAEliminar, setDesgloseAEliminar] = useState<DesgloseApi | null>(null);
  const [eliminando, setEliminando] = useState(false);

  useRouteNotification();

  useEffect(() => {
    const controller = new AbortController();

    obtenerSolicitudPorId(idSolicitud, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSolicitud(data);
      })
      .catch((error) => {
        if (isApiRequestCanceled(error) || controller.signal.aborted) return;
        navigate('/solicitudes', {
          replace: true,
          state: createRouteNotificationState(
            getApiErrorMessage(error, 'No se pudo cargar la información de la solicitud.'),
            getApiErrorTitle(error),
          ),
        });
      });

    return () => controller.abort();
  }, [idSolicitud, navigate]);

  const listado = usePaginatedList<DesgloseApi>({
    fetcher: (params, signal) => listarDesglosesPorSolicitud(idSolicitud, params, signal),
    pageSize: REGISTROS_POR_PAGINA,
    errorMessage: 'No se pudieron cargar los desgloses.',
  });

  async function confirmarEliminacion() {
    if (!desgloseAEliminar || eliminando) return;
    const desglose = desgloseAEliminar;

    setEliminando(true);
    try {
      await eliminarDesglose(idSolicitud, desglose.idDesglose);
      setDesgloseAEliminar(null);
      await listado.handleAfterDelete();
      showMessage('Desglose eliminado correctamente.', 'Éxito');
    } catch (error) {
      setDesgloseAEliminar(null);
      notifyApiError(error, 'No se pudo eliminar el desglose.');
    } finally {
      setEliminando(false);
    }
  }

  const columnas = useMemo<DataTableColumn<DesgloseApi>[]>(
    () => [
      {
        key: 'mes',
        header: 'Mes',
        headerClassName: 'col-mes',
        render: (desglose) => obtenerNombreMes(desglose.mes),
      },
      {
        key: 'anio',
        header: 'Año',
        headerClassName: 'text-center col-anio',
        cellClassName: 'text-center',
        render: (desglose) => desglose.anio,
      },
      {
        key: 'horas',
        header: 'Horas',
        headerClassName: 'd-none d-md-table-cell text-end col-horas',
        cellClassName: 'd-none d-md-table-cell text-end',
        render: (desglose) => formatoDecimal.format(desglose.horas),
      },
      {
        key: 'monto',
        header: 'Monto',
        headerClassName: 'text-end col-monto',
        cellClassName: 'text-end',
        render: (desglose) => formatoDecimal.format(desglose.monto),
      },
      {
        key: 'iva',
        header: 'IVA (13%)',
        headerClassName: 'text-end col-iva',
        cellClassName: 'text-end',
        render: (desglose) => formatoDecimal.format(desglose.iva),
      },
      {
        key: 'total',
        header: 'Total',
        headerClassName: 'text-end col-total',
        cellClassName: 'text-end',
        render: (desglose) => formatoDecimal.format(desglose.total),
      },
      {
        key: 'porcentajeCobro',
        header: '% Cobro',
        headerClassName: 'd-none d-md-table-cell text-end col-porcentaje',
        cellClassName: 'd-none d-md-table-cell text-end',
        render: (desglose) => `${formatoDecimal.format(desglose.porcentajeCobro)}%`,
      },
      {
        key: 'observaciones',
        header: 'Observaciones',
        headerClassName: 'd-none d-lg-table-cell col-observaciones',
        cellClassName: 'd-none d-lg-table-cell',
        render: (desglose) => {
          const texto = desglose.observaciones || '—';
          return <span title={texto}>{texto}</span>;
        },
      },
      {
        key: 'acciones',
        header: 'Acciones',
        headerClassName: 'text-center col-acciones',
        cellClassName: 'text-center',
        render: (desglose) => (
          <div className="d-inline-flex justify-content-center gap-1">
            <ActionIconButton
              to={`/solicitudes/${idSolicitud}/desgloses/editar/${desglose.idDesglose}`}
              iconClass="bi-pencil-fill"
              title="Editar desglose"
              ariaLabel={`Editar desglose ${obtenerNombreMes(desglose.mes)} ${desglose.anio}`}
            />
            <ActionIconButton
              iconClass="bi-trash-fill"
              title="Eliminar desglose"
              ariaLabel={`Eliminar desglose ${obtenerNombreMes(desglose.mes)} ${desglose.anio}`}
              onClick={() => setDesgloseAEliminar(desglose)}
            />
          </div>
        ),
      },
    ],
    [idSolicitud],
  );

  const tituloEncabezado = solicitud
    ? `Desgloses — ${solicitud.consecutivoOficio} (${solicitud.titulo})`
    : 'Mantenimiento de Desgloses';

  return (
    <>
      <PageHeaderCard title={tituloEncabezado}>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <Link to="/solicitudes" className="btn btn-sm btn-outline-secondary">
            <i className="bi bi-arrow-left me-1" aria-hidden="true" />
            Regresar a Solicitudes
          </Link>
          <Link
            to={`/solicitudes/${idSolicitud}/desgloses/crear`}
            className="btn btn-sm btn-nuevo"
          >
            <i className="bi bi-file-earmark me-1" aria-hidden="true" />
            Nuevo
          </Link>
        </div>
      </PageHeaderCard>

      <SectionCard title="Información" headerVariant="card-header" bodyClassName="p-0">
        <DataTable
          columns={columnas}
          data={listado.items}
          rowKey={(desglose) => desglose.idDesglose}
          fixedRows={REGISTROS_POR_PAGINA}
          loading={listado.isLoading}
          loadingMessage="Cargando desgloses..."
          emptyMessage="Esta solicitud no tiene desgloses registrados."
          tableClassName="desgloses-table"
        />
      </SectionCard>

      <PaginationBar
        currentPage={listado.currentPage}
        totalPages={listado.totalPages}
        totalItems={listado.totalItems}
        pageSize={listado.pageSize}
        onPageChange={listado.setCurrentPage}
        ariaLabel="Paginación de desgloses"
      />

      <ConfirmDeleteModal
        show={desgloseAEliminar !== null}
        itemLabel={
          desgloseAEliminar
            ? `${obtenerNombreMes(desgloseAEliminar.mes)} ${desgloseAEliminar.anio}`
            : undefined
        }
        loading={eliminando}
        onCancel={() => setDesgloseAEliminar(null)}
        onConfirm={confirmarEliminacion}
      />
    </>
  );
}

export default function DesglosesIndex() {
  const { idSolicitud } = useParams();
  const navigate = useNavigate();
  const id = Number(idSolicitud);
  const esValido = Number.isInteger(id) && id > 0;

  useEffect(() => {
    if (!esValido) {
      navigate('/solicitudes', {
        replace: true,
        state: createRouteNotificationState('Identificador de solicitud inválido.', 'Advertencia'),
      });
    }
  }, [esValido, navigate]);

  if (!esValido) return null;

  return <ListadoDesgloses key={id} idSolicitud={id} />;
}
