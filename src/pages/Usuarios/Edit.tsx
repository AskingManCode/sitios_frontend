import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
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
import { useEstadosUsuario } from '../../hooks/useEstadosUsuario';
import { createRouteNotificationState } from '../../hooks/useRouteNotification';
import {
  ESTADOS_USUARIO,
  actualizarUsuario,
  cambiarEstadoUsuario,
  obtenerUsuarioPorId,
  type ActualizarUsuarioPayload,
  type CodigoEstadoUsuario,
} from '../../services/usuariosService';
import { getApiErrorMessage, getApiErrorTitle } from '../../utils/apiError';

interface UsuarioEditForm {
  nombreCompleto: string;
  correo: string;
  nombreUsuario: string;
  codigoEstado: CodigoEstadoUsuario;
  contrasenaActual: string;
  contrasenaNueva: string;
  confirmarContrasena: string;
}

function validarFormularioEdicion(formData: UsuarioEditForm): string | null {
  if (!formData.nombreCompleto.trim() || !formData.correo.trim() || !formData.codigoEstado) {
    return 'Complete todos los campos obligatorios marcados con *.';
  }

  const deseaCambiarContrasena = Boolean(
    formData.contrasenaActual || formData.contrasenaNueva || formData.confirmarContrasena,
  );

  if (!deseaCambiarContrasena) return null;

  if (!formData.contrasenaActual || !formData.contrasenaNueva || !formData.confirmarContrasena) {
    return 'Debe indicar la contraseña actual, la nueva contraseña y su confirmación.';
  }

  if (formData.contrasenaNueva !== formData.confirmarContrasena) {
    return 'La confirmación de contraseña no coincide.';
  }

  return null;
}

function construirPayloadActualizacion(formData: UsuarioEditForm): ActualizarUsuarioPayload {
  const deseaCambiarContrasena = Boolean(
    formData.contrasenaActual || formData.contrasenaNueva || formData.confirmarContrasena,
  );

  return {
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
}

export default function UsuariosEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showMessage, notifyApiError } = useNotification();
  const { usuario: usuarioSesion, refrescarPerfil, logout } = useAuth();
  const { opcionesEstado, cargandoEstados } = useEstadosUsuario();

  const idUsuario = Number(id);

  const [estadoInicial, setEstadoInicial] = useState<CodigoEstadoUsuario | ''>('');
  const [cargandoUsuario, setCargandoUsuario] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [formData, setFormData] = useState<UsuarioEditForm>({
    nombreCompleto: '',
    correo: '',
    nombreUsuario: '',
    codigoEstado: ESTADOS_USUARIO.ACTIVO,
    contrasenaActual: '',
    contrasenaNueva: '',
    confirmarContrasena: '',
  });

  useEffect(() => {
    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
      navigate('/usuarios', {
        replace: true,
        state: createRouteNotificationState('Identificador de usuario inválido.', 'Advertencia'),
      });
      return;
    }

    let cancelled = false;
    setCargandoUsuario(true);

    obtenerUsuarioPorId(idUsuario)
      .then((usuarioData) => {
        if (cancelled) return;
        setEstadoInicial(usuarioData.codigoEstado);
        setFormData({
          nombreCompleto: usuarioData.nombreCompleto ?? '',
          correo: usuarioData.correo ?? '',
          nombreUsuario: usuarioData.nombreUsuario ?? '',
          codigoEstado: usuarioData.codigoEstado ?? ESTADOS_USUARIO.ACTIVO,
          contrasenaActual: '',
          contrasenaNueva: '',
          confirmarContrasena: '',
        });
      })
      .catch((error) => {
        if (cancelled) return;
        navigate('/usuarios', {
          replace: true,
          state: createRouteNotificationState(
            getApiErrorMessage(error, 'Usuario no encontrado.'),
            getApiErrorTitle(error),
          ),
        });
      })
      .finally(() => {
        if (!cancelled) setCargandoUsuario(false);
      });

    return () => {
      cancelled = true;
    };
  }, [idUsuario, navigate]);

  const cargando = cargandoUsuario || cargandoEstados;

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (cargando || guardando) return;

    const mensajeValidacion = validarFormularioEdicion(formData);
    if (mensajeValidacion) {
      showMessage(mensajeValidacion, 'Validación');
      return;
    }

    const payload = construirPayloadActualizacion(formData);

    setGuardando(true);
    let datosActualizados = false;
    try {
      await actualizarUsuario(idUsuario, payload);
      datosActualizados = true;

      if (formData.codigoEstado !== estadoInicial) {
        await cambiarEstadoUsuario(idUsuario, formData.codigoEstado);
        setEstadoInicial(formData.codigoEstado);
      }

      if (usuarioSesion?.idUsuario === idUsuario) {
        if (formData.codigoEstado !== ESTADOS_USUARIO.ACTIVO) {
          logout({ omitirAviso: true });
          navigate('/login', {
            replace: true,
            state: { mensaje: 'Su cuenta cambió de estado y la sesión fue cerrada.' },
          });
          return;
        }
        await refrescarPerfil();
      }

      navigate('/usuarios', {
        state: createRouteNotificationState('Usuario actualizado correctamente.', 'Éxito'),
      });
    } catch (error) {
      if (datosActualizados) {
        showMessage(
          `Los datos del usuario se guardaron, pero no se pudo actualizar el estado:\n${getApiErrorMessage(
            error,
            'Intente cambiar el estado nuevamente.',
          )}`,
          getApiErrorTitle(error),
        );
      } else {
        notifyApiError(error, 'No se pudo actualizar el usuario.');
      }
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
