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
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import { createRouteNotificationState } from '../../../hooks/useRouteNotification';
import {
  crearTarea,
  listarUsuariosParaTareas,
} from '../../../services/tareasService';

export default function TareasCreate() {
  const { idSolicitud } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { showMessage, notifyApiError } = useNotification();

  const [descripcion, setDescripcion] = useState('');
  const [fecha, setFecha] = useState('');
  const [horas, setHoras] = useState('');
  const [usuarioElegido, setUsuarioElegido] = useState('');
  const [opcionesUsuarios, setOpcionesUsuarios] = useState<SelectOption[]>([]);
  const [guardando, setGuardando] = useState(false);

  const solicitud = Number(idSolicitud);
  const solicitudValida = Number.isSafeInteger(solicitud) && solicitud > 0;
  const rutaListado = `/solicitudes/${solicitud}/tareas`;

  // Selecciona el usuario de la sesión hasta que se elija otro.
  const idUsuario = usuarioElegido || String(usuario?.idUsuario ?? '');

  useEffect(() => {
    if (!solicitudValida) return;

    const controller = new AbortController();

    listarUsuariosParaTareas(controller.signal)
      .then((usuarios) => {
        if (controller.signal.aborted) return;

        setOpcionesUsuarios(
          usuarios.map((item) => ({
            value: String(item.idUsuario),
            label: item.nombreCompleto,
          })),
        );
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          notifyApiError(error, 'No se pudieron cargar los usuarios.');
        }
      });

    return () => controller.abort();
  }, [notifyApiError, solicitudValida]);

  if (!solicitudValida) {
    return (
      <Navigate
        to="/solicitudes"
        replace
        state={createRouteNotificationState('La solicitud indicada no es válida.', 'Advertencia')}
      />
    );
  }

  async function guardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (guardando) return;

    const texto = descripcion.trim();
    const horasNormalizadas = horas.trim().replace(',', '.');
    const horasInvertidas = Number(horasNormalizadas);

    // Valida los campos antes de enviar la solicitud a la API.
    if (!texto || !fecha || !opcionesUsuarios.some((item) => item.value === idUsuario)) {
      showMessage('Completá la descripción, la fecha y el usuario.', 'Validación');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(horasNormalizadas) || horasInvertidas <= 0 || horasInvertidas > 24) {
      showMessage('Ingresá entre 0,01 y 24 horas, con hasta dos decimales.', 'Validación');
      return;
    }

    setGuardando(true);
    try {
      await crearTarea({
        idSolicitud: solicitud,
        descripcion: texto,
        fecha,
        idUsuario: Number(idUsuario),
        horasInvertidas,
      });

      navigate(rutaListado, {
        state: createRouteNotificationState('Tarea creada correctamente.', 'Éxito'),
      });
    } catch (error) {
      notifyApiError(error, 'No se pudo crear la tarea.');
      setGuardando(false);
    }
  }

  return (
    <>
      <PageHeaderCard>
        <FormActionBar
          backTo={rutaListado}
          formId="formTarea"
          saveAriaLabel="Guardar tarea"
          saving={guardando}
        />
      </PageHeaderCard>

      <SectionCard title="Nueva tarea" headerVariant="divider">
        <form id="formTarea" onSubmit={guardar} noValidate>
          <div className="row g-3">
            <FormField
              id="descripcion"
              name="descripcion"
              label="Descripción"
              value={descripcion}
              onChange={(event) => setDescripcion(event.target.value)}
              colClassName="col-12"
              required
              disabled={guardando}
            />

            <FormField
              id="fecha"
              name="fecha"
              label="Fecha"
              type="date"
              value={fecha}
              onChange={(event) => setFecha(event.target.value)}
              required
              disabled={guardando}
            />

            <FormSelectField
              id="idUsuario"
              name="idUsuario"
              label="Usuario"
              value={idUsuario}
              onChange={(event) => setUsuarioElegido(event.target.value)}
              options={opcionesUsuarios}
              placeholderOption="Seleccione un usuario"
              required
              disabled={guardando || opcionesUsuarios.length === 0}
            />

            <FormField
              id="horas"
              name="horas"
              label="Horas invertidas"
              value={horas}
              onChange={(event) => setHoras(event.target.value)}
              placeholder="Ej. 1,5"
              required
              disabled={guardando}
            />
          </div>
        </form>
      </SectionCard>
    </>
  );
}
