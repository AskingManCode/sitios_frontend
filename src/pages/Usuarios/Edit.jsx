import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FormActionBar,
  FormField,
  FormSelectField,
  PageHeaderCard,
  PasswordField,
  SectionCard,
} from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { listarEstadosUsuario } from '../../services/catalogosService';
import {
  actualizarUsuario,
  cambiarEstadoUsuario,
  obtenerUsuarioPorId,
} from '../../services/usuariosService';
import { getApiErrorMessage, getApiErrorStatus } from '../../utils/apiError';
import '../../styles/usuarios.css';

export default function UsuariosEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showMessage } = useNotification();
  const { usuario: usuarioSesion, refrescarPerfil } = useAuth();

  const userId = Number(id);

  const [estados, setEstados] = useState([]);
  const [estadoInicial, setEstadoInicial] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [formData, setFormData] = useState({
    nombreCompleto: '',
    correo: '',
    nombreUsuario: '',
    codigoEstado: 'ACTIVO',
    contrasenaActual: '',
    contrasenaNueva: '',
    confirmarContrasena: '',
  });

  useEffect(() => {
    if (!Number.isInteger(userId) || userId <= 0) {
      navigate('/usuarios', {
        replace: true,
        state: {
          notification: {
            title: 'Advertencia',
            message: 'Identificador de usuario inválido.',
          },
        },
      });
      return;
    }

    let cancelled = false;
    setCargando(true);

    Promise.all([obtenerUsuarioPorId(userId), listarEstadosUsuario()])
      .then(([usuarioData, estadosData]) => {
        if (cancelled) return;
        setEstados(estadosData);
        setEstadoInicial(usuarioData.codigoEstado);
        setFormData({
          nombreCompleto: usuarioData.nombreCompleto ?? '',
          correo: usuarioData.correo ?? '',
          nombreUsuario: usuarioData.nombreUsuario ?? '',
          codigoEstado: usuarioData.codigoEstado ?? 'ACTIVO',
          contrasenaActual: '',
          contrasenaNueva: '',
          confirmarContrasena: '',
        });
      })
      .catch((error) => {
        if (cancelled) return;
        const status = getApiErrorStatus(error);
        navigate('/usuarios', {
          replace: true,
          state: {
            notification: {
              title: status === 404 ? 'Advertencia' : 'Error',
              message: getApiErrorMessage(error, 'Usuario no encontrado.'),
            },
          },
        });
      })
      .finally(() => {
        if (!cancelled) setCargando(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate, userId]);

  const opcionesEstado = useMemo(
    () =>
      estados.map((est) => ({
        value: est.codigoEstado,
        label: est.nombre,
      })),
    [estados],
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (cargando || guardando) return;

    if (!formData.nombreCompleto.trim() || !formData.correo.trim() || !formData.codigoEstado) {
      showMessage('Complete todos los campos obligatorios marcados con *.', 'Validación');
      return;
    }

    const deseaCambiarContrasena = Boolean(
      formData.contrasenaActual || formData.contrasenaNueva || formData.confirmarContrasena,
    );

    if (deseaCambiarContrasena) {
      if (!formData.contrasenaActual || !formData.contrasenaNueva || !formData.confirmarContrasena) {
        showMessage(
          'Debe indicar la contraseña actual, la nueva contraseña y su confirmación.',
          'Validación',
        );
        return;
      }

      if (formData.contrasenaNueva !== formData.confirmarContrasena) {
        showMessage('La confirmación de contraseña no coincide.', 'Validación');
        return;
      }
    }

    const payload = {
      nombreCompleto: formData.nombreCompleto.trim(),
      correo: formData.correo.trim(),
      ...(deseaCambiarContrasena
        ? {
            contrasenaActual: formData.contrasenaActual,
            contrasena: formData.contrasenaNueva,
            confirmarContrasena: formData.confirmarContrasena,
          }
        : {}),
    };

    setGuardando(true);
    try {
      await actualizarUsuario(userId, payload);

      if (formData.codigoEstado !== estadoInicial) {
        await cambiarEstadoUsuario(userId, formData.codigoEstado);
      }

      if (usuarioSesion?.idUsuario === userId) {
        await refrescarPerfil();
      }

      navigate('/usuarios', {
        state: {
          notification: {
            title: 'Éxito',
            message: 'Usuario actualizado correctamente.',
          },
        },
      });
    } catch (error) {
      const status = getApiErrorStatus(error);
      const titulo = status === 400 || status === 409 ? 'Advertencia' : 'Error';
      showMessage(getApiErrorMessage(error, 'No se pudo actualizar el usuario.'), titulo);
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo="/usuarios"
          formId="formEditUsuario"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Editar Usuario" headerVariant="divider" bodyClassName="p-4">
        {cargando ? (
          <div className="text-center py-4 text-muted">
            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
            Cargando datos del usuario...
          </div>
        ) : (
          <form id="formEditUsuario" onSubmit={handleSubmit} noValidate>
            <div className="row g-3">
              <FormField
                id="nombreCompleto"
                name="nombreCompleto"
                label="Nombre completo"
                required
                maxLength={150}
                value={formData.nombreCompleto}
                onChange={handleChange}
                disabled={guardando}
              />

              <FormField
                id="correo"
                name="correo"
                label="Correo electrónico"
                type="email"
                required
                maxLength={150}
                value={formData.correo}
                onChange={handleChange}
                disabled={guardando}
              />

              <FormField
                id="nombreUsuario"
                name="nombreUsuario"
                label="Nombre de usuario"
                required
                maxLength={50}
                value={formData.nombreUsuario}
                onChange={handleChange}
                readOnly
              />

              <FormSelectField
                id="codigoEstado"
                name="codigoEstado"
                label="Estado"
                required
                value={formData.codigoEstado}
                onChange={handleChange}
                options={opcionesEstado}
                disabled={guardando}
              />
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
                maxLength={100}
                autoComplete="current-password"
                colClassName="col-md-4"
                value={formData.contrasenaActual}
                onChange={handleChange}
                disabled={guardando}
              />

              <PasswordField
                id="ContrasenaNueva"
                name="contrasenaNueva"
                label="Nueva contraseña"
                maxLength={100}
                autoComplete="new-password"
                colClassName="col-md-4"
                value={formData.contrasenaNueva}
                onChange={handleChange}
                disabled={guardando}
              />

              <PasswordField
                id="ConfirmarContrasena"
                name="confirmarContrasena"
                label="Confirmar contraseña"
                maxLength={100}
                autoComplete="new-password"
                colClassName="col-md-4"
                value={formData.confirmarContrasena}
                onChange={handleChange}
                disabled={guardando}
              />
            </div>
          </form>
        )}
      </SectionCard>
    </>
  );
}
