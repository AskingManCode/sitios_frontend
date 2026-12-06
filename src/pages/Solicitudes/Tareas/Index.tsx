import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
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
  eliminarTarea,
  listarTareasPorSolicitud,
  type TareaApi,
} from '../../../services/tareasService';

const columnas: DataTableColumn<TareaApi>[] = [
  {
    key: 'descripcion',
    header: 'Descripción',
    render: (tarea) => tarea.descripcion,
  },
  {
    key: 'fecha',
    header: 'Fecha',
    render: (tarea) => tarea.fecha.slice(0, 10).split('-').reverse().join('/'),
  },
  {
    key: 'usuario',
    header: 'ID del usuario',
    render: (tarea) => tarea.idUsuario || 'Sin asignar',
  },
  {
    key: 'horas',
    header: 'Horas invertidas',
    render: (tarea) => tarea.horasInvertidas,
  },
];

function ListadoTareas({ idSolicitud }: { idSolicitud: number }) {
  const { showMessage, notifyApiError } = useNotification();
  const [tareaAEliminar, setTareaAEliminar] = useState<TareaApi | null>(null);
  const [eliminando, setEliminando] = useState(false);

  useRouteNotification();

  const listado = usePaginatedList<TareaApi>({
    fetcher: (params, signal) =>
      listarTareasPorSolicitud(idSolicitud, params, signal),
    errorMessage: 'No se pudieron cargar las tareas.',
  });

  function solicitarEliminacion(tarea: TareaApi) {
    // Aplica la regla de TAR1 antes de abrir la confirmación.
    if (tarea.idUsuario > 0) {
      showMessage(
        'No se puede eliminar un registro con datos relacionados.',
        'Advertencia',
      );
      return;
    }

    setTareaAEliminar(tarea);
  }

  async function confirmarEliminacion() {
    if (!tareaAEliminar || eliminando) return;

    setEliminando(true);
    try {
      await eliminarTarea(tareaAEliminar.idTarea);
      setTareaAEliminar(null);

      // Actualiza la página o retrocede si se eliminó su última fila.
      await listado.handleAfterDelete();
      showMessage('Tarea eliminada correctamente.', 'Éxito');
    } catch (error) {
      setTareaAEliminar(null);
      notifyApiError(error, 'No se pudo eliminar la tarea.');
    } finally {
      setEliminando(false);
    }
  }

  const columnasConAcciones: DataTableColumn<TareaApi>[] = [
    ...columnas,
    {
      key: 'acciones',
      header: 'Acciones',
      headerClassName: 'text-center',
      cellClassName: 'text-center',
      render: (tarea) => (
        <div className="d-inline-flex gap-2">
          <ActionIconButton
            to={`/solicitudes/${idSolicitud}/tareas/editar/${tarea.idTarea}`}
            iconClass="bi-pencil-fill"
            title="Editar tarea"
            ariaLabel={`Editar tarea ${tarea.idTarea}`}
          />

          <ActionIconButton
            iconClass="bi-trash-fill"
            title="Eliminar tarea"
            ariaLabel={`Eliminar tarea ${tarea.idTarea}`}
            onClick={() => solicitarEliminacion(tarea)}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeaderCard
        title="Mantenimiento de Tareas"
        createTo={`/solicitudes/${idSolicitud}/tareas/crear`}
        createLabel="Nueva tarea"
      />

      <SectionCard title="Tareas de la solicitud" bodyClassName="p-0">
        <DataTable
          columns={columnasConAcciones}
          data={listado.items}
          rowKey={(tarea) => tarea.idTarea}
          loading={listado.isLoading}
          loadingMessage="Cargando tareas..."
          emptyMessage="Esta solicitud no tiene tareas registradas."
        />
      </SectionCard>

      <PaginationBar
        currentPage={listado.currentPage}
        totalPages={listado.totalPages}
        totalItems={listado.totalItems}
        pageSize={listado.pageSize}
        onPageChange={listado.setCurrentPage}
        ariaLabel="Paginación de tareas"
      />

      <ConfirmDeleteModal
        show={tareaAEliminar !== null}
        message="¿Está seguro de que desea eliminar esta tarea?"
        itemLabel={tareaAEliminar?.descripcion}
        loading={eliminando}
        onCancel={() => setTareaAEliminar(null)}
        onConfirm={confirmarEliminacion}
      />
    </>
  );
}

export default function TareasIndex() {
  const { idSolicitud } = useParams();
  const id = Number(idSolicitud);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return (
      <Navigate
        to="/solicitudes"
        replace
        state={createRouteNotificationState('La solicitud indicada no es válida.', 'Advertencia')}
      />
    );
  }

  return <ListadoTareas key={id} idSolicitud={id} />;
}
