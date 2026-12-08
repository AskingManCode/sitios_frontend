import { useState, type FormEvent } from 'react';
import {
  DataTable,
  FormField,
  FormSelectField,
  PageHeaderCard,
  SectionCard,
  type DataTableColumn,
} from '../../../components/common';
import { useNotification } from '../../../context/NotificationContext';
import {
  obtenerReporteMontosMensuales,
  type FilaMontoMensual,
  type ReporteMontosMensuales,
} from '../../../services/reportesService';

const meses = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
].map((label, indice) => ({ value: String(indice + 1), label }));

const formatoMonto = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function ReporteMontosMensualesIndex() {
  const { showMessage, notifyApiError } = useNotification();
  const [mes, setMes] = useState('');
  const [anio, setAnio] = useState(String(new Date().getFullYear()));
  const [generando, setGenerando] = useState(false);
  const [reporte, setReporte] = useState<ReporteMontosMensuales | null>(null);

  async function generarReporte(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (generando) return;

    const anioNumerico = Number(anio);
    if (!mes || !Number.isInteger(anioNumerico) || anioNumerico < 2000 || anioNumerico > 2150) {
      showMessage('Seleccioná un mes e ingresá un año entre 2000 y 2150.', 'Validación');
      return;
    }

    setGenerando(true);
    setReporte(null);

    try {
      setReporte(
        await obtenerReporteMontosMensuales({
          mes: Number(mes),
          anio: anioNumerico,
        }),
      );
    } catch (error) {
      notifyApiError(error, 'No se pudo generar el reporte mensual de montos.');
    } finally {
      setGenerando(false);
    }
  }

  // La API devuelve un solo período para todas las filas del reporte.
  const nombreMes = reporte ? meses[reporte.periodo.mes - 1]?.label : undefined;

  const columnas: DataTableColumn<FilaMontoMensual>[] = [
    {
      key: 'oficio',
      header: 'Consecutivo del oficio',
      render: (fila) => fila.consecutivoOficio,
    },
    { key: 'titulo', header: 'Título de la solicitud', render: (fila) => fila.titulo },
    { key: 'mes', header: 'Mes', render: () => nombreMes },
    { key: 'anio', header: 'Año', render: () => reporte?.periodo.anio },
    {
      key: 'monto',
      header: 'Monto',
      headerClassName: 'text-end',
      cellClassName: 'text-end',
      render: (fila) => formatoMonto.format(fila.monto),
    },
    {
      key: 'iva',
      header: 'IVA',
      headerClassName: 'text-end',
      cellClassName: 'text-end',
      render: (fila) => formatoMonto.format(fila.iva),
    },
    {
      key: 'total',
      header: 'Total por solicitud',
      headerClassName: 'text-end',
      cellClassName: 'text-end',
      render: (fila) => formatoMonto.format(fila.total),
    },
  ];

  return (
    <>
      <PageHeaderCard title="Reporte mensual de montos" />

      <SectionCard title="Filtros del reporte" headerVariant="divider" className="mb-4">
        <form onSubmit={generarReporte} noValidate>
          <div className="row g-3">
            <FormSelectField
              id="mes"
              name="mes"
              label="Mes"
              value={mes}
              onChange={(event) => setMes(event.target.value)}
              options={meses}
              placeholderOption="Seleccione un mes"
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
              required
              disabled={generando}
            />
          </div>

          <button type="submit" className="btn btn-sm btn-nuevo mt-3" disabled={generando}>
            {generando ? 'Generando...' : 'Generar reporte'}
          </button>
        </form>
      </SectionCard>

      {reporte && (
        <SectionCard title={`${nombreMes} de ${reporte.periodo.anio}`} bodyClassName="p-0">
          <DataTable
            columns={columnas}
            data={reporte.filas}
            rowKey={(fila) => fila.idDesglose}
            fixedRows={0}
            emptyMessage="No hay montos para el período seleccionado."
          />

          {/* Muestra las sumas calculadas por la API. */}
          <dl className="d-flex flex-wrap justify-content-end gap-4 border-top p-3 mb-0">
            <div className="text-end">
              <dt>Suma de monto</dt>
              <dd className="mb-0">{formatoMonto.format(reporte.totales.sumaMonto)}</dd>
            </div>
            <div className="text-end">
              <dt>Suma de IVA</dt>
              <dd className="mb-0">{formatoMonto.format(reporte.totales.sumaIva)}</dd>
            </div>
            <div className="text-end">
              <dt>Suma total</dt>
              <dd className="mb-0">{formatoMonto.format(reporte.totales.sumaTotal)}</dd>
            </div>
          </dl>
        </SectionCard>
      )}
    </>
  );
}
