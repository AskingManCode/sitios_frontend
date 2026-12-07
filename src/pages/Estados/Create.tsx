import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormActionBar, FormField, PageHeaderCard, SectionCard } from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { createRouteNotificationState } from '../../hooks/useRouteNotification';
import {
  crearEstadoSolicitud,
  type EstadoSolicitudApi,
} from '../../services/estadosSolicitudService';

export default function EstadosCreate() {
  const { showMessage, notifyApiError } = useNotification();
  const navigate = useNavigate();
  const [guardando, setGuardando] = useState(false);
  const [formData, setFormData] = useState<EstadoSolicitudApi>({ codigoEstado: '', nombre: '' });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'codigoEstado' ? value.toUpperCase() : value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (guardando) return;

    const codigoEstado = formData.codigoEstado.trim();
    const nombre = formData.nombre.trim();

    if (!codigoEstado || !nombre) {
      showMessage('Complete todos los campos obligatorios marcados con *.', 'Validación');
      return;
    }

    if (!/^[A-Z_]{2,20}$/.test(codigoEstado)) {
      showMessage(
        'El código debe tener entre 2 y 20 caracteres, solo letras sin tildes o guion bajo.',
        'Validación',
      );
      return;
    }

    if (nombre.length < 2 || nombre.length > 50) {
      showMessage('El nombre debe tener entre 2 y 50 caracteres.', 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await crearEstadoSolicitud({ codigoEstado, nombre });
      navigate('/estados', {
        state: createRouteNotificationState('Estado creado correctamente.', 'Éxito'),
      });
    } catch (error) {
      notifyApiError(error, 'No se pudo crear el estado.');
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo="/estados"
          formId="formEstado"
          saveAriaLabel="Guardar estado"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Formulario Estado" headerVariant="divider" bodyClassName="p-4">
        <form id="formEstado" onSubmit={handleSubmit} noValidate>
          <div className="row g-3">
            <FormField
              id="codigoEstado"
              name="codigoEstado"
              label="Código"
              required
              maxLength={20}
              value={formData.codigoEstado}
              onChange={handleChange}
              disabled={guardando}
            />
            <FormField
              id="nombre"
              name="nombre"
              label="Nombre"
              required
              maxLength={50}
              value={formData.nombre}
              onChange={handleChange}
              disabled={guardando}
            />
          </div>
        </form>
      </SectionCard>
    </>
  );
}
