import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';
import { ESTADOS_USUARIO_MOCK, USUARIOS_MOCK } from './usuariosMock';
import '../../styles/usuarios.css';

function PasswordField({ id, name, label, value, visible, onChange, onToggle }) {
  return (
    <div className="col-md-4">
      <label htmlFor={id} className="form-label fw-bold mb-1 usuarios-form-label">
        {label}
      </label>
      <div className="input-group">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          className="form-control"
          value={value}
          onChange={onChange}
        />
        <button
          className="btn btn-outline-secondary"
          type="button"
          title="Mostrar/Ocultar contraseña"
          aria-label={`Mostrar u ocultar ${label.toLowerCase()}`}
          onClick={onToggle}
        >
          <i
            className={`bi ${visible ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}

export default function UsuariosEdit() {
  const { id } = useParams();
  const { showMessage } = useNotification();

  // TODO: Consultar usuario por :id desde GET /api/v1/usuarios/:id
  const usuarioInicial = useMemo(
    () =>
      USUARIOS_MOCK.find((item) => item.idUsuario === Number(id)) ??
      USUARIOS_MOCK[0],
    [id],
  );

  const [formData, setFormData] = useState({
    idUsuario: usuarioInicial.idUsuario,
    nombreCompleto: usuarioInicial.nombreCompleto,
    correo: usuarioInicial.correo,
    nombreUsuario: usuarioInicial.nombreUsuario,
    codigoEstado: usuarioInicial.codigoEstado,
    contrasenaActual: '',
    contrasenaNueva: '',
    confirmarContrasena: '',
  });

  const [visibilidadPassword, setVisibilidadPassword] = useState({
    actual: false,
    nueva: false,
    confirmar: false,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleVisibilidad = (campo) => {
    setVisibilidadPassword((prev) => ({ ...prev, [campo]: !prev[campo] }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !formData.nombreCompleto.trim() ||
      !formData.correo.trim() ||
      !formData.nombreUsuario.trim()
    ) {
      showMessage(
        'Complete todos los campos obligatorios marcados con *.',
        'Validación',
      );
      return;
    }

    // TODO: Conectar con PUT /api/v1/usuarios/:id
    showMessage(
      `Cambios del usuario "${formData.nombreUsuario}" validados en pantalla (pendiente de conexión con API).`,
      'Editar Usuario',
    );
  };

  return (
    <>
      {/* Encabezado */}
      <div className="card border-0 shadow-sm mb-4 usuarios-header-card">
        <div className="card-body py-3">
          <div className="d-flex gap-2 mb-3">
            <Link
              to="/usuarios"
              className="btn btn-accion rounded-circle"
              aria-label="Regresar al listado"
              title="Regresar"
            >
              <i className="bi bi-arrow-left" aria-hidden="true" />
            </Link>
            <button
              type="submit"
              form="formEditUsuario"
              className="btn btn-accion rounded-circle"
              aria-label="Guardar cambios"
              title="Guardar"
            >
              <i className="bi bi-floppy-fill" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Card del formulario */}
      <div className="card shadow-sm border-0">
        <div className="card-body p-4">
          <div className="mb-4 pb-3 border-bottom">
            <h5 className="fw-bold mb-0 usuarios-section-title">Editar Usuario</h5>
          </div>

          <form id="formEditUsuario" onSubmit={handleSubmit} noValidate>
            <div className="row g-3">
              {/* Nombre completo */}
              <div className="col-md-6">
                <label
                  htmlFor="nombreCompleto"
                  className="form-label fw-bold mb-1 usuarios-form-label"
                >
                  Nombre completo <span className="text-danger">*</span>
                </label>
                <input
                  id="nombreCompleto"
                  name="nombreCompleto"
                  type="text"
                  className="form-control"
                  maxLength={150}
                  value={formData.nombreCompleto}
                  onChange={handleChange}
                />
              </div>

              {/* Correo */}
              <div className="col-md-6">
                <label
                  htmlFor="correo"
                  className="form-label fw-bold mb-1 usuarios-form-label"
                >
                  Correo electrónico <span className="text-danger">*</span>
                </label>
                <input
                  id="correo"
                  name="correo"
                  type="email"
                  className="form-control"
                  maxLength={150}
                  value={formData.correo}
                  onChange={handleChange}
                />
              </div>

              {/* Nombre de usuario */}
              <div className="col-md-6">
                <label
                  htmlFor="nombreUsuario"
                  className="form-label fw-bold mb-1 usuarios-form-label"
                >
                  Nombre de usuario <span className="text-danger">*</span>
                </label>
                <input
                  id="nombreUsuario"
                  name="nombreUsuario"
                  type="text"
                  className="form-control"
                  maxLength={50}
                  value={formData.nombreUsuario}
                  onChange={handleChange}
                />
              </div>

              {/* Estado */}
              <div className="col-md-6">
                <label
                  htmlFor="codigoEstado"
                  className="form-label fw-bold mb-1 usuarios-form-label"
                >
                  Estado <span className="text-danger">*</span>
                </label>
                <select
                  id="codigoEstado"
                  name="codigoEstado"
                  className="form-select"
                  value={formData.codigoEstado}
                  onChange={handleChange}
                >
                  {ESTADOS_USUARIO_MOCK.map((estado) => (
                    <option key={estado.codigoEstado} value={estado.codigoEstado}>
                      {estado.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sección de cambio de contraseña */}
            <div className="row g-3 mt-4">
              <div className="col-12">
                <hr />
                <h6 className="fw-bold text-muted mb-3">Cambiar Contraseña</h6>
                <small className="text-muted d-block mb-3">
                  Deje estos campos vacíos si no desea cambiar la contraseña.
                </small>
              </div>

              <PasswordField
                id="ContrasenaActual"
                name="contrasenaActual"
                label="Contraseña actual"
                value={formData.contrasenaActual}
                visible={visibilidadPassword.actual}
                onChange={handleChange}
                onToggle={() => toggleVisibilidad('actual')}
              />

              <PasswordField
                id="ContrasenaNueva"
                name="contrasenaNueva"
                label="Nueva contraseña"
                value={formData.contrasenaNueva}
                visible={visibilidadPassword.nueva}
                onChange={handleChange}
                onToggle={() => toggleVisibilidad('nueva')}
              />

              <PasswordField
                id="ConfirmarContrasena"
                name="confirmarContrasena"
                label="Confirmar contraseña"
                value={formData.confirmarContrasena}
                visible={visibilidadPassword.confirmar}
                onChange={handleChange}
                onToggle={() => toggleVisibilidad('confirmar')}
              />
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
