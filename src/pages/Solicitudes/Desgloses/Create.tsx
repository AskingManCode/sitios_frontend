import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FormActionBar, PageHeaderCard, SectionCard } from '../../../components/common';
import { useNotification } from '../../../context/NotificationContext';
import { createRouteNotificationState } from '../../../hooks/useRouteNotification';
import { crearDesglose } from '../../../services/desglosesService';
import {
  DesgloseForm,
  validarYConstruirDesglose,
  type DesgloseFormValues,
} from '../../../components/forms/DesgloseForm';

function FormularioCrearDesglose({ idSolicitud }: { idSolicitud: number }) {
  const { showMessage, notifyApiError } = useNotification();
  const navigate = useNavigate();

  const fechaActual = new Date();
  const [guardando, setGuardando] = useState(false);
  const [formData, setFormData] = useState<DesgloseFormValues>({
    mes: String(fechaActual.getMonth() + 1),
    anio: String(fechaActual.getFullYear()),
    horas: '',
    monto: '',
    porcentajeCobro: '0',
    observaciones: '',
  });

  const rutaListado = `/solicitudes/${idSolicitud}/desgloses`;

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (guardando) return;

    const { error, payload } = validarYConstruirDesglose(formData);
    if (error || !payload) {
      showMessage(error ?? 'Revise los datos ingresados.', 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await crearDesglose(idSolicitud, payload);
      navigate(rutaListado, {
        state: createRouteNotificationState('Desglose creado correctamente.', 'Éxito'),
      });
    } catch (apiError) {
      notifyApiError(apiError, 'No se pudo crear el desglose.');
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo={rutaListado}
          formId="formDesgloseCreate"
          saveAriaLabel="Guardar desglose"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Formulario Desglose" headerVariant="divider" bodyClassName="p-4">
        <DesgloseForm
          formId="formDesgloseCreate"
          values={formData}
          onChange={handleChange}
          onSubmit={handleSubmit}
          disabled={guardando}
        />
      </SectionCard>
    </>
  );
}

export default function DesglosesCreate() {
  const { idSolicitud } = useParams();
  const navigate = useNavigate();
  const id = Number(idSolicitud);
  const esValido = Number.isInteger(id) && id > 0;

  useEffect(() => {
    if (!esValido) {
      navigate('/solicitudes', {
        replace: true,
        state: createRouteNotificationState('Identificador de solicitud inválido.', 'Advertencia'),
      });
    }
  }, [esValido, navigate]);

  if (!esValido) return null;

  return <FormularioCrearDesglose key={id} idSolicitud={id} />;
}
