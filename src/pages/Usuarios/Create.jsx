import { useEffect, useMemo, useState } from 'react';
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
import { listarEstadosUsuario } from '../../services/catalogosService';
import { crearUsuario } from '../../services/usuariosService';
import { getApiErrorMessage, getApiErrorStatus } from '../../utils/apiError';
import '../../styles/usuarios.css';

export default function UsuariosCreate() {
  const { showMessage } = useNotification();
  const navigate = useNavigate();

  const [estados, setEstados] = useState([]);
  const [cargandoEstados, setCargandoEstados] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [formData, setFormData] = useState({
    nombreCompleto: '',
    correo: '',
    nombreUsuario: '',
    contrasena: '',
    codigoEstado: 'ACTIVO',
  });

  useEffect(() => {
    let cancelled = false;
    listarEstadosUsuario()
      .then((data) => {
        if (cancelled) return;
        setEstados(data);
        if (data.length > 0) {
          const activo = data.find((e) => String(e.codigoEstado).toUpperCase() === 'ACTIVO');
          setFormData((prev) => ({
            ...prev,
            codigoEstado: activo ? activo.codigoEstado : data[0].codigoEstado,
          }));
        }
      })
      .catch((error) => {
        if (!cancelled) {
          showMessage(
            getApiErrorMessage(error, 'No se pudieron cargar los estados de usuario.'),
            'Error',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setCargandoEstados(false);
      });

    return () => {
      cancelled = true;
    };
  }, [showMessage]);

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
        state: {
          notification: {
            title: 'Éxito',
            message: 'Usuario creado correctamente.',
          },
        },
      });
    } catch (error) {
      const status = getApiErrorStatus(error);
      const titulo = status === 400 || status === 409 ? 'Advertencia' : 'Error';
      showMessage(getApiErrorMessage(error, 'No se pudo crear el usuario.'), titulo);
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
