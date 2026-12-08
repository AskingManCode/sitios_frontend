import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormActionBar, FormField, PageHeaderCard, SectionCard } from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { createRouteNotificationState } from '../../hooks/useRouteNotification';
import {
  crearRepresentante,
  type RepresentantePayload,
} from '../../services/representantesService';
import { validarRepresentante } from '../../utils/validarRepresentante';

export default function RepresentantesCreate() {
  const { showMessage, notifyApiError } = useNotification();
  const navigate = useNavigate();
  const [guardando, setGuardando] = useState(false);
  const [formData, setFormData] = useState<RepresentantePayload>({ nombre: '', email: '' });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (guardando) return;

    const error = validarRepresentante(formData);
    if (error) {
      showMessage(error, 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await crearRepresentante({ nombre: formData.nombre.trim(), email: formData.email.trim() });
      navigate('/representantes', {
        state: createRouteNotificationState('Representante creado correctamente.', 'Éxito'),
      });
    } catch (requestError) {
      notifyApiError(requestError, 'No se pudo crear el representante.');
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo="/representantes"
          formId="formRepresentante"
          saveAriaLabel="Guardar representante"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Formulario Representante" headerVariant="divider" bodyClassName="p-4">
        <form id="formRepresentante" onSubmit={handleSubmit} noValidate>
          <div className="row g-3">
            <FormField
              id="nombre"
              name="nombre"
              label="Nombre"
              required
              maxLength={150}
              value={formData.nombre}
              onChange={handleChange}
              disabled={guardando}
            />
            <FormField
              id="email"
              name="email"
              label="Correo electrónico"
              type="email"
              required
              maxLength={150}
              value={formData.email}
              onChange={handleChange}
              disabled={guardando}
            />
          </div>
        </form>
      </SectionCard>
    </>
  );
}
