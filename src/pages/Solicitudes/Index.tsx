import { Link } from 'react-router-dom';
import {
  DataTable,
  PageHeaderCard,
  PaginationBar,
  SectionCard,
  type DataTableColumn,
} from '../../components/common';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { useRouteNotification } from '../../hooks/useRouteNotification';
import {
  listarSolicitudes,
  type SolicitudListado,
} from '../../services/solicitudesService';

const columnas: DataTableColumn<SolicitudListado>[] = [
  {
    key: 'oficio',
    header: 'Consecutivo del oficio',
    render: (solicitud) => solicitud.consecutivoOficio,
  },
  {
    key: 'titulo',
    header: 'Título de la solicitud',
    render: (solicitud) => solicitud.titulo,
  },
  {
    key: 'acciones',
    header: 'Acciones',
    headerClassName: 'text-center',
    cellClassName: 'text-center',
    // Abre el mantenimiento de tareas de la solicitud de esta fila.
    render: (solicitud) => (
      <Link
        to={`/solicitudes/${solicitud.idSolicitud}/tareas`}
        className="btn btn-sm btn-nuevo"
        aria-label={`Tareas de ${solicitud.consecutivoOficio}`}
      >
        Tareas
      </Link>
    ),
  },
];

export default function SolicitudesIndex() {
  useRouteNotification();

  const listado = usePaginatedList<SolicitudListado>({
    fetcher: listarSolicitudes,
    pageSize: 5,
    errorMessage: 'No se pudieron cargar las solicitudes.',
  });

  return (
    <>
      <PageHeaderCard title="Solicitudes" />

      <SectionCard title="Listado de solicitudes" bodyClassName="p-0">
        <DataTable
          columns={columnas}
          data={listado.items}
          rowKey={(solicitud) => solicitud.idSolicitud}
          loading={listado.isLoading}
          loadingMessage="Cargando solicitudes..."
          fixedRows={0}
          emptyMessage="No hay solicitudes registradas."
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
    </>
  );
}
