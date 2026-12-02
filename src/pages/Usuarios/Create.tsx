import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FormActionBar,
  FormField,
  FormSelectField,
  PageHeaderCard,
  PasswordField,
  SectionCard,
} from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { useEstadosUsuario } from '../../hooks/useEstadosUsuario';
import { createRouteNotificationState } from '../../hooks/useRouteNotification';
import {
  ESTADOS_USUARIO,
  crearUsuario,
  type CodigoEstadoUsuario,
} from '../../services/usuariosService';

interface UsuarioCreateForm {
  nombreCompleto: string;
  correo: string;
  nombreUsuario: string;
  contrasena: string;
  codigoEstado: CodigoEstadoUsuario;
}

export default function UsuariosCreate() {
  const { showMessage, notifyApiError } = useNotification();
  const navigate = useNavigate();
  const { estados, cargandoEstados, opcionesEstado } = useEstadosUsuario();

  const [guardando, setGuardando] = useState(false);

  const [formData, setFormData] = useState<UsuarioCreateForm>({
    nombreCompleto: '',
    correo: '',
    nombreUsuario: '',
    contrasena: '',
    codigoEstado: ESTADOS_USUARIO.ACTIVO,
  });

  useEffect(() => {
    if (estados.length === 0) return;
    setFormData((prev) => {
      if (estados.some((e) => e.codigoEstado === prev.codigoEstado)) return prev;
      const activo = estados.find(
        (e) => String(e.codigoEstado).toUpperCase() === ESTADOS_USUARIO.ACTIVO,
      );
      return {
        ...prev,
        codigoEstado: (activo ? activo.codigoEstado : estados[0].codigoEstado) as CodigoEstadoUsuario,
      };
    });
  }, [estados]);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (guardando) return;

    if (
      !formData.nombreCompleto.trim() ||
      !formData.correo.trim() ||
      !formData.nombreUsuario.trim() ||
      !formData.contrasena ||
      !formData.codigoEstado
    ) {
      showMessage('Complete todos los campos obligatorios marcados con *.', 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await crearUsuario({
        nombreUsuario: formData.nombreUsuario.trim(),
        nombreCompleto: formData.nombreCompleto.trim(),
        correo: formData.correo.trim(),
        contrasena: formData.contrasena,
        codigoEstado: formData.codigoEstado,
      });

      navigate('/usuarios', {
        state: createRouteNotificationState('Usuario creado correctamente.', 'Éxito'),
      });
    } catch (error) {
      notifyApiError(error, 'No se pudo crear el usuario.');
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo="/usuarios"
          formId="formUsuario"
          saveAriaLabel="Guardar usuario"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Formulario Usuario" headerVariant="divider" bodyClassName="p-4">
        <form id="formUsuario" onSubmit={handleSubmit} noValidate>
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
              disabled={guardando}
            />

            <PasswordField
              id="Contrasena"
              name="contrasena"
              label="Contraseña"
              required
              maxLength={100}
              autoComplete="new-password"
              value={formData.contrasena}
              onChange={handleChange}
              disabled={guardando}
            />

            <FormSelectField
              id="codigoEstado"
              name="codigoEstado"
              label="Estado"
              required
              value={formData.codigoEstado}
              onChange={handleChange}
              options={opcionesEstado}
              disabled={cargandoEstados || guardando}
            />
          </div>
        </form>
      </SectionCard>
    </>
  );
}
