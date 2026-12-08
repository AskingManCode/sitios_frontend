import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FormActionBar, FormField, PageHeaderCard, SectionCard } from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { createRouteNotificationState } from '../../hooks/useRouteNotification';
import {
  actualizarEstadoSolicitud,
  obtenerEstadoSolicitud,
  type EstadoSolicitudApi,
} from '../../services/estadosSolicitudService';
import { getApiErrorMessage, getApiErrorTitle } from '../../utils/apiError';

export default function EstadosEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showMessage, notifyApiError } = useNotification();

  const codigoEstado = id?.trim() ?? '';

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [formData, setFormData] = useState<EstadoSolicitudApi>({
    codigoEstado,
    nombre: '',
  });

  useEffect(() => {
    if (!codigoEstado) {
      navigate('/estados', {
        replace: true,
        state: createRouteNotificationState('Identificador de estado inválido.', 'Advertencia'),
      });
      return;
    }

    let cancelled = false;
    setCargando(true);

    obtenerEstadoSolicitud(codigoEstado)
      .then((estado) => {
        if (cancelled) return;
        setFormData({
          codigoEstado: estado.codigoEstado ?? codigoEstado,
          nombre: estado.nombre ?? '',
        });
      })
      .catch((error) => {
        if (cancelled) return;
        navigate('/estados', {
          replace: true,
          state: createRouteNotificationState(
            getApiErrorMessage(error, 'Estado no encontrado.'),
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
  }, [codigoEstado, navigate]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (cargando || guardando) return;

    if (!formData.nombre.trim()) {
      showMessage('Complete todos los campos obligatorios marcados con *.', 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await actualizarEstadoSolicitud(codigoEstado, { nombre: formData.nombre.trim() });

      navigate('/estados', {
        state: createRouteNotificationState('Estado actualizado correctamente.', 'Éxito'),
      });
    } catch (error) {
      notifyApiError(error, 'No se pudo actualizar el estado.');
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeaderCard>
        <FormActionBar backTo="/estados" formId="formEditEstado" saving={guardando} />
      </PageHeaderCard>

      <SectionCard title="Editar Estado" headerVariant="divider" bodyClassName="p-4">
        {cargando ? (
          <div className="text-center py-4 text-muted">
            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
            Cargando datos del estado...
          </div>
        ) : (
          <form id="formEditEstado" onSubmit={handleSubmit} noValidate>
            <div className="row g-3">
              <FormField
                id="codigoEstado"
                name="codigoEstado"
                label="Identificador"
                value={formData.codigoEstado}
                onChange={handleChange}
                readOnly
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
        )}
      </SectionCard>
    </>
  );
}
