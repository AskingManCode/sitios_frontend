import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FormActionBar, FormField, PageHeaderCard, SectionCard } from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { createRouteNotificationState } from '../../hooks/useRouteNotification';
import {
  actualizarEstadoSolicitud,
  obtenerEstadoSolicitud,
} from '../../services/estadosSolicitudService';
import { isApiRequestCanceled } from '../../utils/apiError';

function FormularioEditarEstado({ codigoEstado }: { codigoEstado: string }) {
  const { showMessage, notifyApiError } = useNotification();
  const navigate = useNavigate();
  const [nombre, setNombre] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    obtenerEstadoSolicitud(codigoEstado, controller.signal)
      .then((estado) => {
        if (!controller.signal.aborted) setNombre(estado.nombre ?? '');
      })
      .catch((error) => {
        if (!controller.signal.aborted && !isApiRequestCanceled(error)) {
          notifyApiError(error, 'No se pudo cargar el estado.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
      });

    return () => controller.abort();
  }, [codigoEstado, notifyApiError]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (nombre === null || guardando) return;

    if (!nombre.trim()) {
      showMessage('Complete todos los campos obligatorios marcados con *.', 'Validación');
      return;
    }

    if (nombre.trim().length < 2 || nombre.trim().length > 50) {
      showMessage('El nombre debe tener entre 2 y 50 caracteres.', 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await actualizarEstadoSolicitud(codigoEstado, { nombre: nombre.trim() });
      navigate('/estados', {
        state: createRouteNotificationState('Estado actualizado correctamente.', 'Éxito'),
      });
    } catch (error) {
      notifyApiError(error, 'No se pudo actualizar el estado.');
      setGuardando(false);
    }
  };

  if (cargando) {
    return <p role="status">Cargando estado...</p>;
  }

  if (nombre === null) {
    return <Link to="/estados">Volver al listado de estados</Link>;
  }

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo="/estados"
          formId="formEstado"
          saveAriaLabel="Guardar cambios del estado"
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
              value={codigoEstado}
              onChange={() => undefined}
              readOnly
            />
            <FormField
              id="nombre"
              name="nombre"
              label="Nombre"
              required
              maxLength={50}
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              disabled={guardando}
            />
          </div>
        </form>
      </SectionCard>
    </>
  );
}

export default function EstadosEdit() {
  const { id } = useParams();
  const codigoEstado = id?.trim() ?? '';

  if (!codigoEstado) {
    return <div className="alert alert-warning">El estado indicado no es válido.</div>;
  }

  return <FormularioEditarEstado key={codigoEstado} codigoEstado={codigoEstado} />;
}
