import { useMemo, useState } from 'react';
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
          <div className="d-inline-flex justify-content-center align-items-center gap-2">
            <ActionIconButton
              to={`/solicitudes/${solicitud.idSolicitud}/desgloses`}
              iconClass="bi-calculator-fill"
              title="Desglose"
              ariaLabel={`Desglose de ${solicitud.consecutivoOficio}`}
            />
            <ActionIconButton
              to={`/solicitudes/${solicitud.idSolicitud}/tareas`}
              iconClass="bi-list-check"
              title="Tareas"
              ariaLabel={`Tareas de ${solicitud.consecutivoOficio}`}
            />
            <ActionIconButton
              to={`/solicitudes/editar/${solicitud.idSolicitud}`}
              iconClass="bi-pencil-fill"
              title="Editar"
              ariaLabel={`Editar ${solicitud.consecutivoOficio}`}
            />
            <ActionIconButton
              iconClass="bi-trash-fill"
              title="Eliminar"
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
