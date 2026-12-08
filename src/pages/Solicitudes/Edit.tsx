import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FormActionBar,
  PageHeaderCard,
  SectionCard,
  type SelectOption,
} from '../../components/common';
import { useNotification } from '../../context/NotificationContext';
import { createRouteNotificationState } from '../../hooks/useRouteNotification';
import {
  listarEstadosSolicitud,
  type EstadoSolicitudApi,
} from '../../services/estadosSolicitudService';
import {
  listarRepresentantes,
  type RepresentanteApi,
} from '../../services/representantesService';
import {
  actualizarSolicitud,
  obtenerSolicitudPorId,
} from '../../services/solicitudesService';
import {
  getApiErrorMessage,
  getApiErrorTitle,
  isApiRequestCanceled,
} from '../../utils/apiError';
import { SolicitudForm, type SolicitudFormValues } from '../../components/forms/SolicitudForm';

function normalizarFechaInput(fecha?: string | null): string {
  return fecha ? fecha.slice(0, 10) : '';
}

function normalizarOpcional(valor: string): string | null {
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : null;
}

export default function SolicitudesEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showMessage, notifyApiError } = useNotification();

  const idSolicitud = Number(id);

  const [representantes, setRepresentantes] = useState<RepresentanteApi[]>([]);
  const [estados, setEstados] = useState<EstadoSolicitudApi[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [formData, setFormData] = useState<SolicitudFormValues>({
    consecutivoOficio: '',
    titulo: '',
    idRepresentante: '',
    codigoEstado: '',
    fechaIngreso: '',
    fechaRespuesta: '',
    fechaInicio: '',
    documentoRespuesta: '',
    documentoInicio: '',
    descripcion: '',
    observaciones: '',
  });

  useEffect(() => {
    if (!Number.isInteger(idSolicitud) || idSolicitud <= 0) {
      navigate('/solicitudes', {
        replace: true,
        state: createRouteNotificationState('Identificador de solicitud inválido.', 'Advertencia'),
      });
      return;
    }

    const controller = new AbortController();
    setCargando(true);

    Promise.all([
      obtenerSolicitudPorId(idSolicitud, controller.signal),
      listarRepresentantes(controller.signal),
      listarEstadosSolicitud(controller.signal),
    ])
      .then(([solicitud, reps, ests]) => {
        if (controller.signal.aborted) return;

        const repsConActual =
          solicitud.idRepresentante &&
          !reps.some((rep) => rep.idRepresentante === solicitud.idRepresentante)
            ? [
                ...reps,
                {
                  idRepresentante: solicitud.idRepresentante,
                  nombre:
                    solicitud.representante?.nombre ?? `Representante #${solicitud.idRepresentante}`,
                  email: '',
                },
              ]
            : reps;

        const estsConActual =
          solicitud.codigoEstado &&
          !ests.some(
            (est) => est.codigoEstado.toUpperCase() === solicitud.codigoEstado.toUpperCase(),
          )
            ? [
                ...ests,
                {
                  codigoEstado: solicitud.codigoEstado,
                  nombre: solicitud.estado?.nombre ?? solicitud.codigoEstado,
                },
              ]
            : ests;

        setRepresentantes(repsConActual);
        setEstados(estsConActual);
        setFormData({
          consecutivoOficio: solicitud.consecutivoOficio ?? '',
          titulo: solicitud.titulo ?? '',
          idRepresentante: solicitud.idRepresentante ? String(solicitud.idRepresentante) : '',
          codigoEstado: solicitud.codigoEstado ?? '',
          fechaIngreso: normalizarFechaInput(solicitud.fechaIngreso),
          fechaRespuesta: normalizarFechaInput(solicitud.fechaRespuesta),
          fechaInicio: normalizarFechaInput(solicitud.fechaInicio),
          documentoRespuesta: solicitud.documentoRespuesta ?? '',
          documentoInicio: solicitud.documentoInicio ?? '',
          descripcion: solicitud.descripcion ?? '',
          observaciones: solicitud.observaciones ?? '',
        });
      })
      .catch((error) => {
        if (isApiRequestCanceled(error) || controller.signal.aborted) return;
        navigate('/solicitudes', {
          replace: true,
          state: createRouteNotificationState(
            getApiErrorMessage(error, 'No se pudo cargar la solicitud.'),
            getApiErrorTitle(error),
          ),
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
      });

    return () => controller.abort();
  }, [idSolicitud, navigate]);

  const representantesOptions = useMemo<SelectOption[]>(
    () =>
      representantes.map((rep) => ({
        value: String(rep.idRepresentante),
        label: rep.nombre,
      })),
    [representantes],
  );

  const estadosOptions = useMemo<SelectOption[]>(
    () =>
      estados.map((est) => ({
        value: est.codigoEstado,
        label: est.nombre,
      })),
    [estados],
  );

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (guardando || cargando) return;

    const idRepresentante = Number(formData.idRepresentante);
    if (
      !formData.consecutivoOficio.trim() ||
      !formData.titulo.trim() ||
      !formData.fechaIngreso.trim() ||
      !formData.codigoEstado.trim() ||
      !Number.isInteger(idRepresentante) ||
      idRepresentante <= 0
    ) {
      showMessage('Complete todos los campos obligatorios marcados con *.', 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await actualizarSolicitud(idSolicitud, {
        consecutivoOficio: formData.consecutivoOficio.trim(),
        titulo: formData.titulo.trim(),
        idRepresentante,
        codigoEstado: formData.codigoEstado.trim(),
        fechaIngreso: formData.fechaIngreso.trim(),
        fechaRespuesta: normalizarOpcional(formData.fechaRespuesta),
        fechaInicio: normalizarOpcional(formData.fechaInicio),
        documentoRespuesta: normalizarOpcional(formData.documentoRespuesta),
        documentoInicio: normalizarOpcional(formData.documentoInicio),
        descripcion: normalizarOpcional(formData.descripcion),
        observaciones: normalizarOpcional(formData.observaciones),
      });

      navigate('/solicitudes', {
        state: createRouteNotificationState('Solicitud actualizada correctamente.', 'Éxito'),
      });
    } catch (error) {
      notifyApiError(error, 'No se pudo actualizar la solicitud.');
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo="/solicitudes"
          formId="formSolicitudEdit"
          saveAriaLabel="Guardar cambios de solicitud"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Editar Solicitud" headerVariant="divider" bodyClassName="p-4">
        {cargando ? (
          <div className="text-center text-muted py-4">
            <span
              className="spinner-border spinner-border-sm me-2"
              role="status"
              aria-hidden="true"
            />
            Cargando solicitud...
          </div>
        ) : (
          <SolicitudForm
            formId="formSolicitudEdit"
            values={formData}
            onChange={handleChange}
            onSubmit={handleSubmit}
            representantesOptions={representantesOptions}
            estadosOptions={estadosOptions}
            cargandoRepresentantes={false}
            cargandoEstados={false}
            disabled={guardando}
          />
        )}
      </SectionCard>
    </>
  );
}
