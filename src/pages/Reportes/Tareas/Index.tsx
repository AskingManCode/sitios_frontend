import { useEffect, useState, type FormEvent } from 'react';
import {
  DataTable,
  FormField,
  FormSelectField,
  PageHeaderCard,
  SectionCard,
  type DataTableColumn,
} from '../../../components/common';
import type { SelectOption } from '../../../components/common/forms/FormSelectField';
import { useNotification } from '../../../context/NotificationContext';
import {
  obtenerReporteTareasUsuario,
  type ReporteTareasUsuario,
  type TareaReporteUsuario,
} from '../../../services/reportesService';
import { listarUsuariosParaTareas } from '../../../services/tareasService';

const meses = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
].map((label, indice) => ({ value: String(indice + 1), label }));

const formatoHoras = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function ReporteTareasUsuarioIndex() {
  const { showMessage, notifyApiError } = useNotification();
  const [usuarios, setUsuarios] = useState<SelectOption[]>([]);
  const [idUsuario, setIdUsuario] = useState('');
  const [mes, setMes] = useState('');
  const [anio, setAnio] = useState(String(new Date().getFullYear()));
  const [generando, setGenerando] = useState(false);
  const [reporte, setReporte] = useState<ReporteTareasUsuario | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    // Reutiliza el catálogo de usuarios del formulario de tareas.
    listarUsuariosParaTareas(controller.signal)
      .then((catalogo) => {
        if (controller.signal.aborted) return;

        setUsuarios(
          catalogo.map((usuario) => ({
            value: String(usuario.idUsuario),
            label: usuario.nombreCompleto,
          })),
        );
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          notifyApiError(error, 'No se pudieron cargar los usuarios.');
        }
      });

    return () => controller.abort();
  }, [notifyApiError]);

  async function generarReporte(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (generando) return;

    if (!idUsuario || !mes || !/^[1-9]\d{3}$/.test(anio)) {
      showMessage('Seleccioná un usuario, un mes e ingresá un año de cuatro dígitos.', 'Validación');
      return;
    }

    setGenerando(true);
    setReporte(null);

    try {
      setReporte(
        await obtenerReporteTareasUsuario({
          idUsuario: Number(idUsuario),
          mes: Number(mes),
          anio: Number(anio),
        }),
      );
    } catch (error) {
      notifyApiError(error, 'No se pudo generar el reporte de tareas.');
    } finally {
      setGenerando(false);
    }
  }

  const columnas: DataTableColumn<TareaReporteUsuario>[] = [
    { key: 'usuario', header: 'Usuario', render: () => reporte?.usuario.nombreCompleto },
    {
      key: 'fecha',
      header: 'Fecha',
      render: (tarea) => tarea.fecha.slice(0, 10).split('-').reverse().join('/'),
    },
    { key: 'descripcion', header: 'Descripción', render: (tarea) => tarea.descripcion },
    {
      key: 'horas',
      header: 'Horas invertidas',
      render: (tarea) => formatoHoras.format(tarea.horasInvertidas),
    },
    { key: 'oficio', header: 'Consecutivo del oficio', render: (tarea) => tarea.solicitud },
    { key: 'titulo', header: 'Título de la solicitud', render: (tarea) => tarea.tituloSolicitud },
  ];

  return (
    <>
      <PageHeaderCard title="Reporte de tareas por usuario" />

      <SectionCard title="Filtros del reporte" headerVariant="divider" className="mb-4">
        <form onSubmit={generarReporte} noValidate>
          <div className="row g-3">
            <FormSelectField
              id="idUsuario"
              name="idUsuario"
              label="Usuario"
              value={idUsuario}
              onChange={(event) => setIdUsuario(event.target.value)}
              options={usuarios}
              placeholderOption="Seleccione un usuario"
              colClassName="col-md-4"
              required
              disabled={generando || usuarios.length === 0}
            />

            <FormSelectField
              id="mes"
              name="mes"
              label="Mes"
              value={mes}
              onChange={(event) => setMes(event.target.value)}
              options={meses}
              placeholderOption="Seleccione un mes"
              colClassName="col-md-4"
              required
              disabled={generando}
            />

            <FormField
              id="anio"
              name="anio"
              label="Año"
              type="number"
              value={anio}
              onChange={(event) => setAnio(event.target.value)}
              colClassName="col-md-4"
              required
              disabled={generando}
            />
          </div>

          <button
            type="submit"
            className="btn btn-sm btn-nuevo mt-3"
            disabled={generando || usuarios.length === 0}
          >
            {generando ? 'Generando...' : 'Generar reporte'}
          </button>
        </form>
      </SectionCard>

      {reporte && (
        <SectionCard
          title={`Tareas de ${meses[reporte.periodo.mes - 1]?.label ?? reporte.periodo.mes} de ${reporte.periodo.anio}`}
          bodyClassName="p-0"
        >
          <DataTable
            columns={columnas}
            data={reporte.tareas}
            rowKey={(tarea) => tarea.idTarea}
            fixedRows={0}
            emptyMessage="No hay tareas para el usuario y el período seleccionados."
          />

          <p className="text-end fw-bold border-top p-3 mb-0">
            Total de horas invertidas: {formatoHoras.format(reporte.totalHoras)}
          </p>
        </SectionCard>
      )}
    </>
  );
}
