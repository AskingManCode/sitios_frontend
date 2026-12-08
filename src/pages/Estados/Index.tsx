import { useState } from 'react';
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
  eliminarEstadoSolicitud,
  listarEstadosSolicitudPaginado,
  type EstadoSolicitudApi,
} from '../../services/estadosSolicitudService';

const REGISTROS_POR_PAGINA = 10;

export default function EstadosIndex() {
  const { showMessage, notifyApiError } = useNotification();
  const [estadoAEliminar, setEstadoAEliminar] = useState<EstadoSolicitudApi | null>(null);
  const [eliminando, setEliminando] = useState(false);

  useRouteNotification();

  const listado = usePaginatedList<EstadoSolicitudApi>({
    fetcher: listarEstadosSolicitudPaginado,
    pageSize: REGISTROS_POR_PAGINA,
    errorMessage: 'No se pudo cargar la lista de estados.',
  });

  async function confirmarEliminacion() {
    if (!estadoAEliminar || eliminando) return;

    setEliminando(true);
    try {
      await eliminarEstadoSolicitud(estadoAEliminar.codigoEstado);
      setEstadoAEliminar(null);
      showMessage('Estado eliminado correctamente.', 'Éxito');
      await listado.handleAfterDelete();
    } catch (error) {
      setEstadoAEliminar(null);
      notifyApiError(error, 'No se pudo eliminar el estado.');
    } finally {
      setEliminando(false);
    }
  }

  const columnas: DataTableColumn<EstadoSolicitudApi>[] = [
    {
      key: 'codigoEstado',
      header: 'Identificador',
      headerClassName: 'text-center',
      cellClassName: 'text-center',
      render: (estado) => estado.codigoEstado,
    },
    {
      key: 'nombre',
      header: 'Nombre',
      headerClassName: 'text-center',
      cellClassName: 'text-center',
      render: (estado) => estado.nombre,
    },
    {
      key: 'acciones',
      header: 'Acciones',
      headerClassName: 'text-center',
      cellClassName: 'text-center',
      render: (estado) => (
        <div className="d-inline-flex justify-content-center gap-2">
          <ActionIconButton
            to={`/estados/editar/${encodeURIComponent(estado.codigoEstado)}`}
            iconClass="bi-pencil-fill"
            title="Editar"
            ariaLabel={`Editar ${estado.nombre}`}
          />
          <ActionIconButton
            iconClass="bi-trash-fill"
            title="Eliminar"
            ariaLabel={`Eliminar ${estado.nombre}`}
            onClick={() => setEstadoAEliminar(estado)}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeaderCard
        title="Mantenimiento de Estados de Solicitud"
        createTo="/estados/crear"
        createLabel="Nuevo Estado"
      />

      <SectionCard title="Información" headerVariant="card-header" bodyClassName="p-0">
        <DataTable
          columns={columnas}
          data={listado.items}
          rowKey={(estado) => estado.codigoEstado}
          loading={listado.isLoading}
          loadingMessage="Cargando estados..."
          emptyMessage="No hay estados registrados."
        />
      </SectionCard>

      <PaginationBar
        currentPage={listado.currentPage}
        totalPages={listado.totalPages}
        totalItems={listado.totalItems}
        pageSize={REGISTROS_POR_PAGINA}
        onPageChange={listado.setCurrentPage}
        ariaLabel="Paginación de estados"
      />

      <ConfirmDeleteModal
        show={Boolean(estadoAEliminar)}
        message="¿Está seguro que desea eliminar el estado?"
        itemLabel={estadoAEliminar?.nombre}
        loading={eliminando}
        onCancel={() => setEstadoAEliminar(null)}
        onConfirm={confirmarEliminacion}
      />
    </>
  );
}
