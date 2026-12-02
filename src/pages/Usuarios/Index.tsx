import { useCallback, useMemo, useState } from 'react';
import {
  ActionIconButton,
  ConfirmDeleteModal,
  DataTable,
  PageHeaderCard,
  PaginationBar,
  SectionCard,
  StatusBadge,
  StatusDropdown,
  type DataTableColumn,
  type StatusDropdownOption,
} from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { useEstadosUsuario } from '../../hooks/useEstadosUsuario';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { useRouteNotification } from '../../hooks/useRouteNotification';
import {
  ESTADOS_USUARIO,
  cambiarEstadoUsuario,
  eliminarUsuario,
  listarUsuarios,
  type CodigoEstadoUsuario,
  type UsuarioApi,
} from '../../services/usuariosService';
import '../../styles/usuarios.css';

const REGISTROS_POR_PAGINA = 10;

const ESTADO_BADGE_MAP: Record<string, { badgeClass: string; iconClass: string }> = {
  [ESTADOS_USUARIO.ACTIVO]: { badgeClass: 'text-bg-success', iconClass: 'bi-check-circle-fill' },
  [ESTADOS_USUARIO.INACTIVO]: { badgeClass: 'text-bg-secondary', iconClass: 'bi-dash-circle-fill' },
  [ESTADOS_USUARIO.BLOQUEADO]: { badgeClass: 'text-bg-danger', iconClass: 'bi-ban' },
};

function getEstadoVisual(codigoEstado?: string) {
  const clave = String(codigoEstado ?? '').toUpperCase();
  return (
    ESTADO_BADGE_MAP[clave] ?? {
      badgeClass: 'text-bg-secondary',
      iconClass: 'bi-question-circle-fill',
    }
  );
}

export default function UsuariosIndex() {
  const { showMessage, notifyApiError } = useNotification();

  useRouteNotification();

  const {
    items: usuarios,
    setItems: setUsuarios,
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    isLoading,
    handleAfterDelete,
  } = usePaginatedList<UsuarioApi>({
    fetcher: listarUsuarios,
    pageSize: REGISTROS_POR_PAGINA,
    errorMessage: 'No se pudo cargar la lista de usuarios.',
  });

  const { estados, mapaEstados } = useEstadosUsuario();
  const [cambiandoEstadoId, setCambiandoEstadoId] = useState<number | null>(null);
  const [usuarioAEliminar, setUsuarioAEliminar] = useState<UsuarioApi | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const opcionesEstado = useMemo<StatusDropdownOption[]>(
    () =>
      estados.map((est) => ({
        value: est.codigoEstado,
        label: est.nombre,
        badgeClass: getEstadoVisual(est.codigoEstado).badgeClass,
      })),
    [estados],
  );

  const handleCambiarEstado = useCallback(
    async (usuario: UsuarioApi, opcion: StatusDropdownOption) => {
      setCambiandoEstadoId(usuario.idUsuario);
      try {
        const actualizado = await cambiarEstadoUsuario(
          usuario.idUsuario,
          opcion.value as CodigoEstadoUsuario,
        );
        setUsuarios((prev) =>
          prev.map((item) =>
            item.idUsuario === usuario.idUsuario
              ? {
                  ...item,
                  ...actualizado,
                  estado: {
                    codigoEstado: opcion.value,
                    nombre: opcion.label,
                  },
                }
              : item,
          ),
        );
        showMessage('Estado actualizado correctamente.', 'Éxito');
      } catch (error) {
        notifyApiError(error, 'No se pudo actualizar el estado del usuario.');
      } finally {
        setCambiandoEstadoId(null);
      }
    },
    [notifyApiError, setUsuarios, showMessage],
  );

  const handleConfirmarEliminar = async () => {
    if (!usuarioAEliminar || eliminando) return;
    const eliminado = usuarioAEliminar;

    setEliminando(true);
    try {
      await eliminarUsuario(eliminado.idUsuario);
      setUsuarioAEliminar(null);
      showMessage('Usuario eliminado correctamente.', 'Éxito');
      await handleAfterDelete();
    } catch (error) {
      setUsuarioAEliminar(null);
      notifyApiError(error, 'No se pudo eliminar el usuario.');
    } finally {
      setEliminando(false);
    }
  };

  const columnas = useMemo<DataTableColumn<UsuarioApi>[]>(
    () => [
      {
        key: 'idUsuario',
        header: 'ID',
        headerClassName: 'text-center col-id',
        cellClassName: 'text-center',
        render: (usuario) => usuario.idUsuario,
      },
      {
        key: 'nombreUsuario',
        header: 'Nombre de usuario',
        headerClassName: 'text-center col-username',
        cellClassName: 'text-center',
        render: (usuario) => usuario.nombreUsuario,
      },
      {
        key: 'nombreCompleto',
        header: 'Nombre completo',
        headerClassName: 'text-center col-fullname',
        cellClassName: 'text-center',
        render: (usuario) => usuario.nombreCompleto,
      },
      {
        key: 'correo',
        header: 'Correo',
        headerClassName: 'd-none d-md-table-cell text-center col-email',
        cellClassName: 'd-none d-md-table-cell text-center',
        render: (usuario) => usuario.correo,
      },
      {
        key: 'estado',
        header: 'Estado',
        headerClassName: 'text-center col-estado',
        cellClassName: 'text-center',
        render: (usuario) => {
          const clave = String(usuario.codigoEstado ?? '').toUpperCase();
          const { badgeClass, iconClass } = getEstadoVisual(clave);
          const nombreEstado =
            usuario.estado?.nombre ?? mapaEstados.get(clave) ?? usuario.codigoEstado;

          return <StatusBadge label={nombreEstado} badgeClass={badgeClass} iconClass={iconClass} />;
        },
      },
      {
        key: 'acciones',
        header: 'Acciones',
        headerClassName: 'text-center col-acciones',
        cellClassName: 'text-center',
        render: (usuario) => (
          <div className="d-inline-flex justify-content-center gap-2">
            <StatusDropdown
              id={`dropdown-estado-${usuario.idUsuario}`}
              ariaLabel={`Cambiar estado de ${usuario.nombreUsuario}`}
              currentValue={usuario.codigoEstado}
              options={opcionesEstado}
              disabled={cambiandoEstadoId === usuario.idUsuario}
              onSelect={(opcion) => handleCambiarEstado(usuario, opcion)}
            />

            <ActionIconButton
              to={`/usuarios/editar/${usuario.idUsuario}`}
              iconClass="bi-pencil-fill"
              title="Editar"
              ariaLabel={`Editar ${usuario.nombreUsuario}`}
            />

            <ActionIconButton
              iconClass="bi-trash-fill"
              title="Eliminar"
              ariaLabel={`Eliminar ${usuario.nombreUsuario}`}
              onClick={() => setUsuarioAEliminar(usuario)}
            />
          </div>
        ),
      },
    ],
    [cambiandoEstadoId, handleCambiarEstado, mapaEstados, opcionesEstado],
  );

  return (
    <>
      <PageHeaderCard
        title="Mantenimiento de Usuarios"
        createTo="/usuarios/crear"
        createLabel="Nuevo Usuario"
      />

      <SectionCard title="Información" headerVariant="card-header" bodyClassName="p-0">
        <DataTable
          columns={columnas}
          data={usuarios}
          rowKey={(usuario) => usuario.idUsuario}
          loading={isLoading}
          loadingMessage="Cargando usuarios..."
          emptyMessage="No hay usuarios registrados."
          tableClassName="usuarios-table"
        />
      </SectionCard>

      <PaginationBar
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={REGISTROS_POR_PAGINA}
        onPageChange={setCurrentPage}
        ariaLabel="Paginación de usuarios"
      />

      <ConfirmDeleteModal
        show={Boolean(usuarioAEliminar)}
        message="¿Está seguro que desea eliminar al usuario?"
        itemLabel={usuarioAEliminar?.nombreUsuario}
        loading={eliminando}
        onCancel={() => setUsuarioAEliminar(null)}
        onConfirm={handleConfirmarEliminar}
      />
    </>
  );
}
