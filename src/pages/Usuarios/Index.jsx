import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ActionIconButton,
  ConfirmDeleteModal,
  DataTable,
  PageHeaderCard,
  PaginationBar,
  SectionCard,
  StatusBadge,
  StatusDropdown,
} from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { listarEstadosUsuario } from '../../services/catalogosService';
import {
  cambiarEstadoUsuario,
  eliminarUsuario,
  listarUsuarios,
} from '../../services/usuariosService';
import { getApiErrorMessage, getApiErrorStatus } from '../../utils/apiError';
import '../../styles/usuarios.css';

const REGISTROS_POR_PAGINA = 10;

const ESTADO_BADGE_MAP = {
  ACTIVO: { badgeClass: 'text-bg-success', iconClass: 'bi-check-circle-fill' },
  INACTIVO: { badgeClass: 'text-bg-secondary', iconClass: 'bi-dash-circle-fill' },
  BLOQUEADO: { badgeClass: 'text-bg-danger', iconClass: 'bi-ban' },
};

function getEstadoVisual(codigoEstado) {
  const clave = String(codigoEstado ?? '').toUpperCase();
  return (
    ESTADO_BADGE_MAP[clave] ?? {
      badgeClass: 'text-bg-secondary',
      iconClass: 'bi-question-circle-fill',
    }
  );
}

export default function UsuariosIndex() {
  const { showMessage } = useNotification();
  const location = useLocation();
  const navigate = useNavigate();

  const [usuarios, setUsuarios] = useState([]);
  const [estados, setEstados] = useState([]);
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [cambiandoEstadoId, setCambiandoEstadoId] = useState(null);
  const [usuarioEliminar, setUsuarioEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  // Mostrar notificación enviada tras crear/editar y limpiar location.state
  useEffect(() => {
    const notification = location.state?.notification;
    if (notification?.message) {
      showMessage(notification.message, notification.title ?? 'Mensaje');
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate, showMessage]);

  // Cargar catálogo de estados una sola vez
  useEffect(() => {
    let cancelled = false;
    listarEstadosUsuario()
      .then((data) => {
        if (!cancelled) setEstados(data);
      })
      .catch((error) => {
        if (!cancelled) {
          showMessage(getApiErrorMessage(error, 'No se pudieron cargar los estados de usuario.'), 'Error');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [showMessage]);

  const cargarUsuarios = useCallback(
    async (pagina) => {
      setCargando(true);
      try {
        const res = await listarUsuarios({ pagina, limite: REGISTROS_POR_PAGINA });
        setUsuarios(res.items ?? []);
        setTotalPaginas(Math.max(1, res.totalPaginas ?? 1));
        setTotalRegistros(res.total ?? 0);
      } catch (error) {
        showMessage(getApiErrorMessage(error, 'No se pudo cargar la lista de usuarios.'), 'Error');
      } finally {
        setCargando(false);
      }
    },
    [showMessage],
  );

  useEffect(() => {
    cargarUsuarios(paginaActual);
  }, [cargarUsuarios, paginaActual]);

  const mapaEstados = useMemo(() => {
    const mapa = new Map();
    for (const est of estados) {
      mapa.set(String(est.codigoEstado).toUpperCase(), est.nombre);
    }
    return mapa;
  }, [estados]);

  const opcionesEstado = useMemo(
    () =>
      estados.map((est) => ({
        value: est.codigoEstado,
        label: est.nombre,
        badgeClass: getEstadoVisual(est.codigoEstado).badgeClass,
      })),
    [estados],
  );

  const handleCambiarEstado = useCallback(
    async (usuario, opcion) => {
      setCambiandoEstadoId(usuario.idUsuario);
      try {
        await cambiarEstadoUsuario(usuario.idUsuario, opcion.value);
        await cargarUsuarios(paginaActual);
        showMessage('Estado actualizado correctamente.', 'Ok');
      } catch (error) {
        showMessage(getApiErrorMessage(error, 'No se pudo actualizar el estado del usuario.'), 'Error');
      } finally {
        setCambiandoEstadoId(null);
      }
    },
    [cargarUsuarios, paginaActual, showMessage],
  );

  const handleConfirmarEliminar = async () => {
    if (!usuarioEliminar || eliminando) return;
    const eliminado = usuarioEliminar;

    setEliminando(true);
    try {
      await eliminarUsuario(eliminado.idUsuario);
      setUsuarioEliminar(null);
      showMessage('Usuario eliminado correctamente.', 'Ok');

      if (usuarios.length === 1 && paginaActual > 1) {
        setPaginaActual((prev) => Math.max(1, prev - 1));
      } else {
        await cargarUsuarios(paginaActual);
      }
    } catch (error) {
      setUsuarioEliminar(null);
      const status = getApiErrorStatus(error);
      const titulo = status === 409 ? 'Advertencia' : 'Error';
      showMessage(getApiErrorMessage(error, 'No se pudo eliminar el usuario.'), titulo);
    } finally {
      setEliminando(false);
    }
  };

  const columnas = useMemo(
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
              onClick={() => setUsuarioEliminar(usuario)}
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
          loading={cargando}
          loadingMessage="Cargando usuarios..."
          emptyMessage="No hay usuarios registrados."
          tableClassName="usuarios-table"
        />
      </SectionCard>

      <PaginationBar
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        totalRegistros={totalRegistros}
        limite={REGISTROS_POR_PAGINA}
        onPageChange={setPaginaActual}
        ariaLabel="Paginación de usuarios"
      />

      <ConfirmDeleteModal
        show={Boolean(usuarioEliminar)}
        message="¿Está seguro que desea eliminar al usuario?"
        itemLabel={usuarioEliminar?.nombreUsuario}
        loading={eliminando}
        onCancel={() => setUsuarioEliminar(null)}
        onConfirm={handleConfirmarEliminar}
      />
    </>
  );
}
