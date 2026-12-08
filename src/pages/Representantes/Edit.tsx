import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FormActionBar, FormField, PageHeaderCard, SectionCard } from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { createRouteNotificationState } from '../../hooks/useRouteNotification';
import {
  actualizarRepresentante,
  obtenerRepresentantePorId,
  type RepresentantePayload,
} from '../../services/representantesService';
import { isApiRequestCanceled } from '../../utils/apiError';
import { validarRepresentante } from '../../utils/validarRepresentante';

function FormularioEditarRepresentante({ idRepresentante }: { idRepresentante: number }) {
  const { showMessage, notifyApiError } = useNotification();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<RepresentantePayload | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    obtenerRepresentantePorId(idRepresentante, controller.signal)
      .then((representante) => {
        if (controller.signal.aborted) return;
        setFormData({ nombre: representante.nombre ?? '', email: representante.email ?? '' });
      })
      .catch((error) => {
        if (!controller.signal.aborted && !isApiRequestCanceled(error)) {
          notifyApiError(error, 'No se pudo cargar el representante.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
      });

    return () => controller.abort();
  }, [idRepresentante, notifyApiError]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formData || guardando) return;

    const error = validarRepresentante(formData);
    if (error) {
      showMessage(error, 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await actualizarRepresentante(idRepresentante, {
        nombre: formData.nombre.trim(),
        email: formData.email.trim(),
      });
      navigate('/representantes', {
        state: createRouteNotificationState('Representante actualizado correctamente.', 'Éxito'),
      });
    } catch (requestError) {
      notifyApiError(requestError, 'No se pudo actualizar el representante.');
      setGuardando(false);
    }
  };

  if (cargando) {
    return <p role="status">Cargando representante...</p>;
  }

  if (!formData) {
    return <Link to="/representantes">Volver al listado de representantes</Link>;
  }

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo="/representantes"
          formId="formRepresentante"
          saveAriaLabel="Guardar cambios del representante"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Formulario Representante" headerVariant="divider" bodyClassName="p-4">
        <form id="formRepresentante" onSubmit={handleSubmit} noValidate>
          <div className="row g-3">
            <FormField
              id="idRepresentante"
              name="idRepresentante"
              label="ID"
              value={String(idRepresentante)}
              onChange={() => undefined}
              readOnly
            />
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

export default function RepresentantesEdit() {
  const { id } = useParams();
  const idRepresentante = Number(id);

  if (!Number.isSafeInteger(idRepresentante) || idRepresentante <= 0) {
    return <div className="alert alert-warning">El representante indicado no es válido.</div>;
  }

  return <FormularioEditarRepresentante key={idRepresentante} idRepresentante={idRepresentante} />;
}
