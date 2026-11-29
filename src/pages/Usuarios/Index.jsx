import { useMemo, useState } from 'react';
import { Button, Dropdown, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';
import { ESTADOS_USUARIO_MOCK, USUARIOS_MOCK } from './usuariosMock';
import '../../styles/usuarios.css';

const REGISTROS_POR_PAGINA = 5;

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

  // TODO: Cargar usuarios y estados desde el API (/api/v1/usuarios y /api/v1/catalogos/estados-usuario)
  const [usuarios, setUsuarios] = useState(USUARIOS_MOCK);
  const [paginaActual, setPaginaActual] = useState(1);
  const [usuarioEliminar, setUsuarioEliminar] = useState(null);

  const totalPaginas = Math.max(1, Math.ceil(usuarios.length / REGISTROS_POR_PAGINA));
  const paginaSegura = Math.min(paginaActual, totalPaginas);

  const usuariosPaginados = useMemo(() => {
    const inicio = (paginaSegura - 1) * REGISTROS_POR_PAGINA;
    return usuarios.slice(inicio, inicio + REGISTROS_POR_PAGINA);
  }, [usuarios, paginaSegura]);

  const paginasVisibles = useMemo(() => {
    const inicio = Math.max(1, paginaSegura - 2);
    const fin = Math.min(totalPaginas, paginaSegura + 2);
    const rango = [];
    for (let i = inicio; i <= fin; i++) {
      rango.push(i);
    }
    return rango;
  }, [paginaSegura, totalPaginas]);

  const handleCambiarEstado = (usuario, nuevoEstado) => {
    // TODO: Conectar con PATCH /api/v1/usuarios/:id/estado
    setUsuarios((prev) =>
      prev.map((item) =>
        item.idUsuario === usuario.idUsuario
          ? {
              ...item,
              codigoEstado: nuevoEstado.codigoEstado,
              estado: nuevoEstado.nombre,
            }
          : item,
      ),
    );
    showMessage(
      `El estado del usuario "${usuario.nombreUsuario}" cambió a "${nuevoEstado.nombre}" (vista previa sin API).`,
      'Estado actualizado',
    );
  };

  const handleConfirmarEliminar = () => {
    if (!usuarioEliminar) return;

    // TODO: Conectar con DELETE /api/v1/usuarios/:id
    const eliminado = usuarioEliminar;
    setUsuarios((prev) =>
      prev.filter((item) => item.idUsuario !== eliminado.idUsuario),
    );
    setUsuarioEliminar(null);
    showMessage(
      `El usuario "${eliminado.nombreUsuario}" fue eliminado de la vista previa (sin API).`,
      'Usuario eliminado',
    );
  };

  return (
    <>
      {/* Bloque superior con borde azul */}
      <div className="card border-0 shadow-sm mb-4 usuarios-header-card">
        <div className="card-body py-3">
          <h1 className="h5 fw-bold mb-3">Mantenimiento de Usuarios</h1>

          <Link to="/usuarios/crear" className="btn btn-sm btn-nuevo">
            <i className="bi bi-file-earmark me-1" aria-hidden="true" />
            Nuevo Usuario
          </Link>
        </div>
      </div>

      {/* Card de Información */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3">
          <h5 className="h5 fw-bold mb-0 usuarios-section-title">Información</h5>
        </div>

        <div className="card-body p-0">
          <div className="table-responsive usuarios-table-responsive">
            <table className="table table-striped table-hover align-middle mb-0 usuarios-table">
              <thead className="table-dark">
                <tr>
                  <th scope="col" className="ps-4 col-id">
                    ID
                  </th>
                  <th scope="col">Nombre de usuario</th>
                  <th scope="col">Nombre completo</th>
                  <th scope="col" className="d-none d-md-table-cell">
                    Correo
                  </th>
                  <th scope="col" className="col-estado">
                    Estado
                  </th>
                  <th scope="col" className="text-end pe-4 col-acciones">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {usuariosPaginados.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-4 text-muted">
                      No hay usuarios registrados.
                    </td>
                  </tr>
                ) : (
                  usuariosPaginados.map((usuario) => {
                    const { badgeClass, iconClass } = getEstadoVisual(
                      usuario.codigoEstado || usuario.estado,
                    );

                    return (
                      <tr key={usuario.idUsuario}>
                        <td className="ps-4">{usuario.idUsuario}</td>
                        <td>{usuario.nombreUsuario}</td>
                        <td>{usuario.nombreCompleto}</td>
                        <td className="d-none d-md-table-cell">{usuario.correo}</td>
                        <td>
                          <span className={`badge rounded-pill ${badgeClass}`}>
                            <i className={`bi ${iconClass} me-1`} aria-hidden="true" />
                            {usuario.estado}
                          </span>
                        </td>
                        <td className="text-end pe-4">
                          <div className="d-inline-flex gap-2">
                            {/* Cambiar estado */}
                            <Dropdown align="end">
                              <Dropdown.Toggle
                                bsPrefix="btn"
                                className="btn btn-sm rounded-circle btn-accion dropdown-toggle"
                                id={`dropdown-estado-${usuario.idUsuario}`}
                                title="Cambiar estado"
                                aria-label={`Cambiar estado de ${usuario.nombreUsuario}`}
                              >
                                <i
                                  className="bi bi-arrow-left-right"
                                  aria-hidden="true"
                                />
                              </Dropdown.Toggle>

                              <Dropdown.Menu className="shadow-sm usuarios-dropdown-menu">
                                {ESTADOS_USUARIO_MOCK.map((estado) => {
                                  const estadoVisual = getEstadoVisual(estado.codigoEstado);
                                  const isActive =
                                    estado.codigoEstado.toUpperCase() ===
                                    String(usuario.codigoEstado).toUpperCase();

                                  return (
                                    <Dropdown.Item
                                      key={estado.codigoEstado}
                                      as="button"
                                      type="button"
                                      className={isActive ? 'active-state' : ''}
                                      disabled={isActive}
                                      aria-current={isActive ? 'true' : undefined}
                                      onClick={() => handleCambiarEstado(usuario, estado)}
                                    >
                                      <span
                                        className={`badge rounded-pill ${estadoVisual.badgeClass} me-2`}
                                      >
                                        &nbsp;
                                      </span>
                                      {estado.nombre}
                                      {isActive && (
                                        <i
                                          className="bi bi-check-lg ms-auto"
                                          aria-hidden="true"
                                        />
                                      )}
                                    </Dropdown.Item>
                                  );
                                })}
                              </Dropdown.Menu>
                            </Dropdown>

                            {/* Editar */}
                            <Link
                              to={`/usuarios/editar/${usuario.idUsuario}`}
                              className="btn btn-sm rounded-circle btn-accion"
                              aria-label={`Editar ${usuario.nombreUsuario}`}
                              title="Editar"
                            >
                              <i className="bi bi-pencil-fill" aria-hidden="true" />
                            </Link>

                            {/* Eliminar */}
                            <button
                              type="button"
                              className="btn btn-sm rounded-circle btn-accion"
                              aria-label={`Eliminar ${usuario.nombreUsuario}`}
                              title="Eliminar"
                              onClick={() => setUsuarioEliminar(usuario)}
                            >
                              <i className="bi bi-trash-fill" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Paginación compacta */}
      {totalPaginas > 1 && (
        <nav aria-label="Paginación de usuarios" className="mt-3">
          <ul className="pagination pagination-sm justify-content-end mb-0 usuarios-pagination">
            <li className={`page-item ${paginaSegura === 1 ? 'disabled' : ''}`}>
              <button
                type="button"
                className="page-link"
                aria-label="Anterior"
                disabled={paginaSegura === 1}
                onClick={() => setPaginaActual((prev) => Math.max(1, prev - 1))}
              >
                <i className="bi bi-chevron-left" aria-hidden="true" />
              </button>
            </li>

            {paginasVisibles.map((numeroPagina) => (
              <li
                key={numeroPagina}
                className={`page-item ${numeroPagina === paginaSegura ? 'active' : ''}`}
              >
                <button
                  type="button"
                  className="page-link"
                  onClick={() => setPaginaActual(numeroPagina)}
                >
                  {numeroPagina}
                </button>
              </li>
            ))}

            <li
              className={`page-item ${paginaSegura === totalPaginas ? 'disabled' : ''}`}
            >
              <button
                type="button"
                className="page-link"
                aria-label="Siguiente"
                disabled={paginaSegura === totalPaginas}
                onClick={() =>
                  setPaginaActual((prev) => Math.min(totalPaginas, prev + 1))
                }
              >
                <i className="bi bi-chevron-right" aria-hidden="true" />
              </button>
            </li>
          </ul>
        </nav>
      )}

      {/* Modal Confirmar Eliminación (encabezado neutro acorde a la paleta) */}
      <Modal
        show={Boolean(usuarioEliminar)}
        onHide={() => setUsuarioEliminar(null)}
        centered
        aria-labelledby="modalEliminarLabel"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h5" id="modalEliminarLabel" className="text-dark fw-semibold">
            <i className="bi bi-exclamation-triangle me-2" aria-hidden="true" />
            Confirmar Eliminación
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-2">¿Está seguro que desea eliminar al usuario?</p>
          <p className="fw-bold mb-0">{usuarioEliminar?.nombreUsuario}</p>
          <small className="text-muted">Esta acción no se puede deshacer.</small>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setUsuarioEliminar(null)}>
            <i className="bi bi-x-lg me-1" aria-hidden="true" />
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleConfirmarEliminar}>
            <i className="bi bi-trash-fill me-1" aria-hidden="true" />
            Eliminar
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
