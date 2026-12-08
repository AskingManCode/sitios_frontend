import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FormActionBar, FormField, PageHeaderCard, SectionCard } from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { createRouteNotificationState } from '../../hooks/useRouteNotification';
import {
  actualizarRepresentante,
  obtenerRepresentantePorId,
  type RepresentantePayload,
} from '../../services/representantesService';
import { getApiErrorMessage, getApiErrorTitle } from '../../utils/apiError';

export default function RepresentantesEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showMessage, notifyApiError } = useNotification();

  const idRepresentante = Number(id);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [formData, setFormData] = useState<RepresentantePayload>({
    nombre: '',
    email: '',
  });

  useEffect(() => {
    if (!Number.isInteger(idRepresentante) || idRepresentante <= 0) {
      navigate('/representantes', {
        replace: true,
        state: createRouteNotificationState(
          'Identificador de representante inválido.',
          'Advertencia',
        ),
      });
      return;
    }

    let cancelled = false;
    setCargando(true);

    obtenerRepresentantePorId(idRepresentante)
      .then((representante) => {
        if (cancelled) return;
        setFormData({
          nombre: representante.nombre ?? '',
          email: representante.email ?? '',
        });
      })
      .catch((error) => {
        if (cancelled) return;
        navigate('/representantes', {
          replace: true,
          state: createRouteNotificationState(
            getApiErrorMessage(error, 'Representante no encontrado.'),
            getApiErrorTitle(error),
          ),
        });
      })
      .finally(() => {
        if (!cancelled) setCargando(false);
      });

    return () => {
      cancelled = true;
    };
  }, [idRepresentante, navigate]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (cargando || guardando) return;

    if (!formData.nombre.trim() || !formData.email.trim()) {
      showMessage('Complete todos los campos obligatorios marcados con *.', 'Validación');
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
    } catch (error) {
      notifyApiError(error, 'No se pudo actualizar el representante.');
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo="/representantes"
          formId="formEditRepresentante"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Editar Representante" headerVariant="divider" bodyClassName="p-4">
        {cargando ? (
          <div className="text-center py-4 text-muted">
            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
            Cargando datos del representante...
          </div>
        ) : (
          <form id="formEditRepresentante" onSubmit={handleSubmit} noValidate>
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
        )}
      </SectionCard>
    </>
  );
}
