import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FormActionBar,
  PageHeaderCard,
  SectionCard,
  type SelectOption,
} from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { createRouteNotificationState } from '../../hooks/useRouteNotification';
import {
  listarRepresentantes,
  type RepresentanteApi,
} from '../../services/representantesService';
import { crearSolicitud } from '../../services/solicitudesService';
import { isApiRequestCanceled } from '../../utils/apiError';
import { SolicitudForm, type SolicitudFormValues } from '../../components/forms/SolicitudForm';

const ESTADO_INICIAL_OPTIONS: SelectOption[] = [{ value: 'NUEVA', label: 'Nueva' }];

function obtenerFechaHoyLocal(): string {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function normalizarOpcional(valor: string): string | null {
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : null;
}

export default function SolicitudesCreate() {
  const { showMessage, notifyApiError } = useNotification();
  const navigate = useNavigate();

  const [representantes, setRepresentantes] = useState<RepresentanteApi[]>([]);
  const [cargandoRepresentantes, setCargandoRepresentantes] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [formData, setFormData] = useState<SolicitudFormValues>({
    consecutivoOficio: '',
    titulo: '',
    idRepresentante: '',
    codigoEstado: 'NUEVA',
    fechaIngreso: obtenerFechaHoyLocal(),
    fechaRespuesta: '',
    fechaInicio: '',
    documentoRespuesta: '',
    documentoInicio: '',
    descripcion: '',
    observaciones: '',
  });

  useEffect(() => {
    const controller = new AbortController();
    setCargandoRepresentantes(true);

    listarRepresentantes(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setRepresentantes(data);
      })
      .catch((error) => {
        if (isApiRequestCanceled(error) || controller.signal.aborted) return;
        notifyApiError(error, 'No se pudieron cargar los representantes.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargandoRepresentantes(false);
      });

    return () => controller.abort();
  }, [notifyApiError]);

  const representantesOptions = useMemo<SelectOption[]>(
    () =>
      representantes.map((rep) => ({
        value: String(rep.idRepresentante),
        label: rep.nombre,
      })),
    [representantes],
  );

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (guardando) return;

    const idRepresentante = Number(formData.idRepresentante);
    if (
      !formData.consecutivoOficio.trim() ||
      !formData.titulo.trim() ||
      !formData.fechaIngreso.trim() ||
      !Number.isInteger(idRepresentante) ||
      idRepresentante <= 0
    ) {
      showMessage('Complete todos los campos obligatorios marcados con *.', 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await crearSolicitud({
        consecutivoOficio: formData.consecutivoOficio.trim(),
        titulo: formData.titulo.trim(),
        idRepresentante,
        fechaIngreso: formData.fechaIngreso.trim(),
        fechaRespuesta: normalizarOpcional(formData.fechaRespuesta),
        fechaInicio: normalizarOpcional(formData.fechaInicio),
        documentoRespuesta: normalizarOpcional(formData.documentoRespuesta),
        documentoInicio: normalizarOpcional(formData.documentoInicio),
        descripcion: normalizarOpcional(formData.descripcion),
        observaciones: normalizarOpcional(formData.observaciones),
      });

      navigate('/solicitudes', {
        state: createRouteNotificationState('Solicitud creada correctamente.', 'Éxito'),
      });
    } catch (error) {
      notifyApiError(error, 'No se pudo crear la solicitud.');
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo="/solicitudes"
          formId="formSolicitud"
          saveAriaLabel="Guardar solicitud"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Formulario Solicitud" headerVariant="divider" bodyClassName="p-4">
        <SolicitudForm
          formId="formSolicitud"
          values={formData}
          onChange={handleChange}
          onSubmit={handleSubmit}
          representantesOptions={representantesOptions}
          estadosOptions={ESTADO_INICIAL_OPTIONS}
          cargandoRepresentantes={cargandoRepresentantes}
          estadoDisabled
          disabled={guardando}
        />
      </SectionCard>
    </>
  );
}
