import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FormActionBar, PageHeaderCard, SectionCard } from '../../../components/common';
import { useNotification } from '../../../context/NotificationContext';
import { createRouteNotificationState } from '../../../hooks/useRouteNotification';
import {
  actualizarDesglose,
  obtenerDesglosePorId,
} from '../../../services/desglosesService';
import {
  getApiErrorMessage,
  getApiErrorTitle,
  isApiRequestCanceled,
} from '../../../utils/apiError';
import {
  DesgloseForm,
  validarYConstruirDesglose,
  type DesgloseFormValues,
} from '../../../components/forms/DesgloseForm';

function FormularioEditarDesglose({
  idSolicitud,
  idDesglose,
}: {
  idSolicitud: number;
  idDesglose: number;
}) {
  const { showMessage, notifyApiError } = useNotification();
  const navigate = useNavigate();

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [formData, setFormData] = useState<DesgloseFormValues>({
    mes: '',
    anio: '',
    horas: '',
    monto: '',
    porcentajeCobro: '0',
    observaciones: '',
  });

  const rutaListado = `/solicitudes/${idSolicitud}/desgloses`;

  useEffect(() => {
    const controller = new AbortController();
    setCargando(true);

    obtenerDesglosePorId(idSolicitud, idDesglose, controller.signal)
      .then((desglose) => {
        if (controller.signal.aborted) return;
        setFormData({
          mes: String(desglose.mes),
          anio: String(desglose.anio),
          horas: String(desglose.horas),
          monto: String(desglose.monto),
          porcentajeCobro: String(desglose.porcentajeCobro),
          observaciones: desglose.observaciones ?? '',
        });
      })
      .catch((error) => {
        if (isApiRequestCanceled(error) || controller.signal.aborted) return;
        navigate(rutaListado, {
          replace: true,
          state: createRouteNotificationState(
            getApiErrorMessage(error, 'No se pudo cargar el desglose.'),
            getApiErrorTitle(error),
          ),
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
      });

    return () => controller.abort();
  }, [idSolicitud, idDesglose, navigate, rutaListado]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (guardando || cargando) return;

    const { error, payload } = validarYConstruirDesglose(formData);
    if (error || !payload) {
      showMessage(error ?? 'Revise los datos ingresados.', 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await actualizarDesglose(idSolicitud, idDesglose, payload);
      navigate(rutaListado, {
        state: createRouteNotificationState('Desglose actualizado correctamente.', 'Éxito'),
      });
    } catch (apiError) {
      notifyApiError(apiError, 'No se pudo actualizar el desglose.');
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo={rutaListado}
          formId="formDesgloseEdit"
          saveAriaLabel="Guardar cambios de desglose"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Editar Desglose" headerVariant="divider" bodyClassName="p-4">
        {cargando ? (
          <div className="text-center text-muted py-4">
            <span
              className="spinner-border spinner-border-sm me-2"
              role="status"
              aria-hidden="true"
            />
            Cargando desglose...
          </div>
        ) : (
          <DesgloseForm
            formId="formDesgloseEdit"
            values={formData}
            onChange={handleChange}
            onSubmit={handleSubmit}
            disabled={guardando}
          />
        )}
      </SectionCard>
    </>
  );
}

export default function DesglosesEdit() {
  const { idSolicitud, idDesglose } = useParams();
  const navigate = useNavigate();

  const solicitudId = Number(idSolicitud);
  const desgloseId = Number(idDesglose);
  const solicitudValida = Number.isInteger(solicitudId) && solicitudId > 0;
  const desgloseValido = Number.isInteger(desgloseId) && desgloseId > 0;

  useEffect(() => {
    if (!solicitudValida) {
      navigate('/solicitudes', {
        replace: true,
        state: createRouteNotificationState('Identificador de solicitud inválido.', 'Advertencia'),
      });
      return;
    }

    if (!desgloseValido) {
      navigate(`/solicitudes/${solicitudId}/desgloses`, {
        replace: true,
        state: createRouteNotificationState('Identificador de desglose inválido.', 'Advertencia'),
      });
    }
  }, [solicitudValida, desgloseValido, solicitudId, navigate]);

  if (!solicitudValida || !desgloseValido) return null;

  return (
    <FormularioEditarDesglose
      key={`${solicitudId}-${desgloseId}`}
      idSolicitud={solicitudId}
      idDesglose={desgloseId}
    />
  );
}
