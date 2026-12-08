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
  eliminarRepresentante,
  listarRepresentantesPaginado,
  type RepresentanteApi,
} from '../../services/representantesService';

const REGISTROS_POR_PAGINA = 10;

export default function RepresentantesIndex() {
  const { showMessage, notifyApiError } = useNotification();
  const [representanteAEliminar, setRepresentanteAEliminar] = useState<RepresentanteApi | null>(
    null,
  );
  const [eliminando, setEliminando] = useState(false);

  useRouteNotification();

  const listado = usePaginatedList<RepresentanteApi>({
    fetcher: listarRepresentantesPaginado,
    pageSize: REGISTROS_POR_PAGINA,
    errorMessage: 'No se pudo cargar la lista de representantes.',
  });

  async function confirmarEliminacion() {
    if (!representanteAEliminar || eliminando) return;

    setEliminando(true);
    try {
      await eliminarRepresentante(representanteAEliminar.idRepresentante);
      setRepresentanteAEliminar(null);
      showMessage('Representante eliminado correctamente.', 'Éxito');
      await listado.handleAfterDelete();
    } catch (error) {
      setRepresentanteAEliminar(null);
      notifyApiError(error, 'No se pudo eliminar el representante.');
    } finally {
      setEliminando(false);
    }
  }

  const columnas: DataTableColumn<RepresentanteApi>[] = [
    {
      key: 'idRepresentante',
      header: 'ID',
      headerClassName: 'text-center',
      cellClassName: 'text-center',
      render: (representante) => representante.idRepresentante,
    },
    {
      key: 'nombre',
      header: 'Nombre',
      headerClassName: 'text-center',
      cellClassName: 'text-center',
      render: (representante) => representante.nombre,
    },
    {
      key: 'email',
      header: 'Correo electrónico',
      headerClassName: 'd-none d-md-table-cell text-center',
      cellClassName: 'd-none d-md-table-cell text-center',
      render: (representante) => representante.email,
    },
    {
      key: 'acciones',
      header: 'Acciones',
      headerClassName: 'text-center',
      cellClassName: 'text-center',
      render: (representante) => (
        <div className="d-inline-flex justify-content-center gap-2">
          <ActionIconButton
            to={`/representantes/editar/${representante.idRepresentante}`}
            iconClass="bi-pencil-fill"
            title="Editar"
            ariaLabel={`Editar ${representante.nombre}`}
          />
          <ActionIconButton
            iconClass="bi-trash-fill"
            title="Eliminar"
            ariaLabel={`Eliminar ${representante.nombre}`}
            onClick={() => setRepresentanteAEliminar(representante)}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeaderCard
        title="Mantenimiento de Representantes"
        createTo="/representantes/crear"
        createLabel="Nuevo Representante"
      />

      <SectionCard title="Información" headerVariant="card-header" bodyClassName="p-0">
        <DataTable
          columns={columnas}
          data={listado.items}
          rowKey={(representante) => representante.idRepresentante}
          loading={listado.isLoading}
          loadingMessage="Cargando representantes..."
          emptyMessage="No hay representantes registrados."
        />
      </SectionCard>

      <PaginationBar
        currentPage={listado.currentPage}
        totalPages={listado.totalPages}
        totalItems={listado.totalItems}
        pageSize={REGISTROS_POR_PAGINA}
        onPageChange={listado.setCurrentPage}
        ariaLabel="Paginación de representantes"
      />

      <ConfirmDeleteModal
        show={Boolean(representanteAEliminar)}
        message="¿Está seguro que desea eliminar al representante?"
        itemLabel={representanteAEliminar?.nombre}
        loading={eliminando}
        onCancel={() => setRepresentanteAEliminar(null)}
        onConfirm={confirmarEliminacion}
      />
    </>
  );
}
