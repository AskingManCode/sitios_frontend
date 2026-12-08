import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  FormActionBar,
  FormField,
  FormSelectField,
  PageHeaderCard,
  SectionCard,
} from '../../../components/common';
import type { SelectOption } from '../../../components/common/forms/FormSelectField';
import { useNotification } from '../../../context/NotificationContext';
import { createRouteNotificationState } from '../../../hooks/useRouteNotification';
import {
  actualizarTarea,
  listarUsuariosParaTareas,
  obtenerTareaPorId,
} from '../../../services/tareasService';
import { getApiErrorMessage, getApiErrorTitle } from '../../../utils/apiError';

interface DatosTarea {
  descripcion: string;
  fecha: string;
  idUsuario: string;
  horas: string;
}

function FormularioEditarTarea({
  idSolicitud,
  idTarea,
}: {
  idSolicitud: number;
  idTarea: number;
}) {
  const navigate = useNavigate();
  const { showMessage, notifyApiError } = useNotification();
  const rutaListado = `/solicitudes/${idSolicitud}/tareas`;

  const [formulario, setFormulario] = useState<DatosTarea | null>(null);
  const [usuarios, setUsuarios] = useState<SelectOption[]>([]);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    // Carga la tarea y el catálogo para rellenar el formulario.
    Promise.all([
      obtenerTareaPorId(idTarea, controller.signal),
      listarUsuariosParaTareas(controller.signal),
    ])
      .then(([tarea, catalogo]) => {
        if (controller.signal.aborted) return;

        if (tarea.idSolicitud !== idSolicitud) {
          navigate(rutaListado, {
            replace: true,
            state: createRouteNotificationState('La tarea no pertenece a esta solicitud.', 'Validación'),
          });
          return;
        }

        const idUsuario = String(tarea.idUsuario);
        const opciones = catalogo.map((usuario) => ({
          value: String(usuario.idUsuario),
          label: usuario.nombreCompleto,
        }));

        // Conserva la asignación actual si el usuario ya no está en el catálogo.
        if (!opciones.some((opcion) => opcion.value === idUsuario)) {
          opciones.push({ value: idUsuario, label: `Usuario ${idUsuario}` });
        }

        setUsuarios(opciones);
        setFormulario({
          descripcion: tarea.descripcion,
          fecha: tarea.fecha.slice(0, 10),
          idUsuario,
          horas: String(tarea.horasInvertidas),
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          navigate(rutaListado, {
            replace: true,
            state: createRouteNotificationState(
              getApiErrorMessage(error, 'No se pudo cargar la tarea.'),
              getApiErrorTitle(error),
            ),
          });
        }
      });

    return () => controller.abort();
  }, [idSolicitud, idTarea, navigate, rutaListado]);

  function cambiarCampo(campo: keyof DatosTarea, valor: string) {
    setFormulario((actual) => (actual ? { ...actual, [campo]: valor } : actual));
  }

  async function guardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formulario || guardando) return;

    const descripcion = formulario.descripcion.trim();
    const horasTexto = formulario.horas.trim().replace(',', '.');
    const horasInvertidas = Number(horasTexto);

    if (!descripcion || !formulario.fecha || !formulario.idUsuario) {
      showMessage('Completá la descripción, la fecha y el usuario.', 'Validación');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(horasTexto) || horasInvertidas <= 0 || horasInvertidas > 24) {
      showMessage('Ingresá entre 0,01 y 24 horas, con hasta dos decimales.', 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await actualizarTarea(idTarea, {
        descripcion,
        fecha: formulario.fecha,
        idUsuario: Number(formulario.idUsuario),
        horasInvertidas,
      });

      navigate(rutaListado, {
        state: createRouteNotificationState('Tarea actualizada correctamente.', 'Éxito'),
      });
    } catch (error) {
      notifyApiError(error, 'No se pudo actualizar la tarea.');
      setGuardando(false);
    }
  }

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo={rutaListado}
          formId="formEditarTarea"
          saveAriaLabel="Guardar cambios de la tarea"
          saveDisabled={!formulario}
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Editar tarea" headerVariant="divider">
        {!formulario ? (
          <div className="text-center py-4 text-muted" role="status">
            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
            Cargando datos de la tarea...
          </div>
        ) : (
          <form id="formEditarTarea" onSubmit={guardar} noValidate>
            <div className="row g-3">
              <FormField
                id="descripcion"
                name="descripcion"
                label="Descripción"
                value={formulario.descripcion}
                onChange={(event) => cambiarCampo('descripcion', event.target.value)}
                colClassName="col-12"
                required
                disabled={guardando}
              />

              <FormField
                id="fecha"
                name="fecha"
                label="Fecha"
                type="date"
                value={formulario.fecha}
                onChange={(event) => cambiarCampo('fecha', event.target.value)}
                required
                disabled={guardando}
              />

              <FormSelectField
                id="idUsuario"
                name="idUsuario"
                label="Usuario"
                value={formulario.idUsuario}
                onChange={(event) => cambiarCampo('idUsuario', event.target.value)}
                options={usuarios}
                required
                disabled={guardando}
              />

              <FormField
                id="horas"
                name="horas"
                label="Horas invertidas"
                value={formulario.horas}
                onChange={(event) => cambiarCampo('horas', event.target.value)}
                required
                disabled={guardando}
              />
            </div>
          </form>
        )}
      </SectionCard>
    </>
  );
}

export default function TareasEdit() {
  const params = useParams();
  const idSolicitud = Number(params.idSolicitud);
  const idTarea = Number(params.idTarea);

  if (!Number.isSafeInteger(idSolicitud) || idSolicitud <= 0) {
    return (
      <Navigate
        to="/solicitudes"
        replace
        state={createRouteNotificationState('La solicitud indicada no es válida.', 'Advertencia')}
      />
    );
  }

  if (!Number.isSafeInteger(idTarea) || idTarea <= 0) {
    return (
      <Navigate
        to={`/solicitudes/${idSolicitud}/tareas`}
        replace
        state={createRouteNotificationState('La tarea indicada no es válida.', 'Advertencia')}
      />
    );
  }

  return (
    <FormularioEditarTarea
      key={`${idSolicitud}-${idTarea}`}
      idSolicitud={idSolicitud}
      idTarea={idTarea}
    />
  );
}
