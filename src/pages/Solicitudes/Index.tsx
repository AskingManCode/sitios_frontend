import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ActionIconButton,
  ConfirmDeleteModal,
  DataTable,
  PageHeaderCard,
  PaginationBar,
  SectionCard,
  type DataTableColumn,
} from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { useRouteNotification } from '../../hooks/useRouteNotification';
import {
  eliminarSolicitud,
  listarSolicitudes,
  type SolicitudApi,
} from '../../services/solicitudesService';
import '../../styles/solicitudes.css';

const REGISTROS_POR_PAGINA = 5;

function formatearFecha(fecha?: string | null): string {
  if (!fecha) return '—';
  const partes = fecha.slice(0, 10).split('-');
  if (partes.length !== 3) return fecha;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export default function SolicitudesIndex() {
  const { showMessage, notifyApiError } = useNotification();
  const [solicitudAEliminar, setSolicitudAEliminar] = useState<SolicitudApi | null>(null);
  const [eliminando, setEliminando] = useState(false);

  useRouteNotification();

  const listado = usePaginatedList<SolicitudApi>({
    fetcher: listarSolicitudes,
    pageSize: REGISTROS_POR_PAGINA,
    errorMessage: 'No se pudieron cargar las solicitudes.',
  });

  async function confirmarEliminacion() {
    if (!solicitudAEliminar || eliminando) return;
    const solicitud = solicitudAEliminar;

    setEliminando(true);
    try {
      await eliminarSolicitud(solicitud.idSolicitud);
      setSolicitudAEliminar(null);
      await listado.handleAfterDelete();
      showMessage('Solicitud eliminada correctamente.', 'Éxito');
    } catch (error) {
      setSolicitudAEliminar(null);
      notifyApiError(error, 'No se pudo eliminar la solicitud.');
    } finally {
      setEliminando(false);
    }
  }

  const columnas = useMemo<DataTableColumn<SolicitudApi>[]>(
    () => [
      {
        key: 'oficio',
        header: 'Consecutivo',
        headerClassName: 'col-oficio',
        render: (solicitud) => (
          <span title={solicitud.consecutivoOficio}>{solicitud.consecutivoOficio}</span>
        ),
      },
      {
        key: 'titulo',
        header: 'Título',
        headerClassName: 'col-titulo',
        render: (solicitud) => <span title={solicitud.titulo}>{solicitud.titulo}</span>,
      },
      {
        key: 'representante',
        header: 'Representante',
        headerClassName: 'd-none d-lg-table-cell col-representante',
        cellClassName: 'd-none d-lg-table-cell',
        render: (solicitud) => {
          const nombre = solicitud.representante?.nombre ?? '—';
          return <span title={nombre}>{nombre}</span>;
        },
      },
      {
        key: 'estado',
        header: 'Estado',
        headerClassName: 'text-center col-estado',
        cellClassName: 'text-center',
        render: (solicitud) => {
          const nombreEstado = solicitud.estado?.nombre ?? solicitud.codigoEstado;
          return (
            <span title={solicitud.semaforo?.descripcion || nombreEstado}>{nombreEstado}</span>
          );
        },
      },
      {
        key: 'fechaIngreso',
        header: 'Ingreso',
        headerClassName: 'd-none d-lg-table-cell text-center col-fecha',
        cellClassName: 'd-none d-lg-table-cell text-center',
        render: (solicitud) => formatearFecha(solicitud.fechaIngreso),
      },
      {
        key: 'fechaRespuesta',
        header: 'Respuesta',
        headerClassName: 'd-none d-lg-table-cell text-center col-fecha',
        cellClassName: 'd-none d-lg-table-cell text-center',
        render: (solicitud) => formatearFecha(solicitud.fechaRespuesta),
      },
      {
        key: 'acciones',
        header: 'Acciones',
        headerClassName: 'text-center col-acciones',
        cellClassName: 'text-center',
        render: (solicitud) => (
          <div className="d-inline-flex flex-wrap justify-content-center align-items-center gap-1">
            <Link
              to={`/solicitudes/${solicitud.idSolicitud}/desgloses`}
              className="btn btn-sm solicitudes-link-btn"
              aria-label={`Desglose de ${solicitud.consecutivoOficio}`}
            >
              Desglose
            </Link>
            <Link
              to={`/solicitudes/${solicitud.idSolicitud}/tareas`}
              className="btn btn-sm solicitudes-link-btn solicitudes-link-btn-primary"
              aria-label={`Tareas de ${solicitud.consecutivoOficio}`}
            >
              Tareas
            </Link>
            <ActionIconButton
              to={`/solicitudes/editar/${solicitud.idSolicitud}`}
              iconClass="bi-pencil-fill"
              title="Editar solicitud"
              ariaLabel={`Editar ${solicitud.consecutivoOficio}`}
            />
            <ActionIconButton
              iconClass="bi-trash-fill"
              title="Eliminar solicitud"
              ariaLabel={`Eliminar ${solicitud.consecutivoOficio}`}
              onClick={() => setSolicitudAEliminar(solicitud)}
            />
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageHeaderCard
        title="Mantenimiento de Solicitudes"
        createTo="/solicitudes/crear"
        createLabel="Nuevo"
      />

      <SectionCard title="Información" headerVariant="card-header" bodyClassName="p-0">
        <DataTable
          columns={columnas}
          data={listado.items}
          rowKey={(solicitud) => solicitud.idSolicitud}
          rowClassName={(solicitud) => solicitud.semaforo?.color || undefined}
          fixedRows={REGISTROS_POR_PAGINA}
          loading={listado.isLoading}
          loadingMessage="Cargando solicitudes..."
          emptyMessage="No hay solicitudes registradas."
          tableClassName="solicitudes-table"
        />
      </SectionCard>

      <PaginationBar
        currentPage={listado.currentPage}
        totalPages={listado.totalPages}
        totalItems={listado.totalItems}
        pageSize={listado.pageSize}
        onPageChange={listado.setCurrentPage}
        ariaLabel="Paginación de solicitudes"
      />

      <ConfirmDeleteModal
        show={solicitudAEliminar !== null}
        itemLabel={
          solicitudAEliminar
            ? `${solicitudAEliminar.consecutivoOficio} — ${solicitudAEliminar.titulo}`
            : undefined
        }
        loading={eliminando}
        onCancel={() => setSolicitudAEliminar(null)}
        onConfirm={confirmarEliminacion}
      />
    </>
  );
}
