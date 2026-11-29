import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';
import { ESTADOS_USUARIO_MOCK } from './usuariosMock';
import '../../styles/usuarios.css';

export default function UsuariosCreate() {
  const { showMessage } = useNotification();

  const [formData, setFormData] = useState({
    nombreCompleto: '',
    correo: '',
    nombreUsuario: '',
    contrasena: '',
    codigoEstado: 'ACTIVO',
  });
  const [mostrarContrasena, setMostrarContrasena] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !formData.nombreCompleto.trim() ||
      !formData.correo.trim() ||
      !formData.nombreUsuario.trim() ||
      !formData.contrasena
    ) {
      showMessage(
        'Complete todos los campos obligatorios marcados con *.',
        'Validación',
      );
      return;
    }

    // TODO: Conectar con POST /api/v1/usuarios
    showMessage(
      `Usuario "${formData.nombreUsuario}" validado en pantalla (pendiente de conexión con API).`,
      'Nuevo Usuario',
    );
  };

  return (
    <>
      {/* Encabezado */}
      <div className="card border-0 shadow-sm mb-4 usuarios-header-card">
        <div className="card-body py-3">
          {/* Botones circulares: Regresar / Guardar */}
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
              form="formUsuario"
              className="btn btn-accion rounded-circle"
              aria-label="Guardar usuario"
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
          {/* Título */}
          <div className="mb-4 pb-3 border-bottom">
            <h5 className="fw-bold mb-0 usuarios-section-title">
              Formulario Usuario
            </h5>
          </div>

          <form id="formUsuario" onSubmit={handleSubmit} noValidate>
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

              {/* Contraseña */}
              <div className="col-md-6">
                <label
                  htmlFor="Contrasena"
                  className="form-label fw-bold mb-1 usuarios-form-label"
                >
                  Contraseña <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <input
                    id="Contrasena"
                    name="contrasena"
                    type={mostrarContrasena ? 'text' : 'password'}
                    className="form-control"
                    value={formData.contrasena}
                    onChange={handleChange}
                  />
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    title="Mostrar/Ocultar contraseña"
                    aria-label="Mostrar u ocultar contraseña"
                    onClick={() => setMostrarContrasena((prev) => !prev)}
                  >
                    <i
                      className={`bi ${mostrarContrasena ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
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
          </form>
        </div>
      </div>
    </>
  );
}
