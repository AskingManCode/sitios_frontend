import type { ChangeEvent, FormEvent } from 'react';
import { FormSelectField, type SelectOption } from '../../../components/common';
import { calcularTotalesDesglose } from '../../../services/desglosesService';

export interface DesgloseFormValues {
  mes: string;
  anio: string;
  horas: string;
  monto: string;
  porcentajeCobro: string;
  observaciones: string;
}

const OPCIONES_MESES: SelectOption[] = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
].map((label, indice) => ({
  value: String(indice + 1),
  label,
}));

const formatoDecimal = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const DECIMAL_MAX_2 = /^\d+(\.\d{1,2})?$/;
const MAX_HORAS = 99999999.99;
const MAX_MONTO = 999999999999.99;

export function validarYConstruirDesglose(values: DesgloseFormValues): {
  error?: string;
  payload?: {
    mes: number;
    anio: number;
    horas: number;
    monto: number;
    porcentajeCobro: number;
    observaciones: string | null;
  };
} {
  const mes = Number(values.mes);
  const anio = Number(values.anio);
  const horasTexto = values.horas.trim();
  const montoTexto = values.monto.trim();
  const porcentajeTexto = values.porcentajeCobro.trim();
  const horas = Number(horasTexto);
  const monto = Number(montoTexto);
  const porcentajeCobro = porcentajeTexto === '' ? 0 : Number(porcentajeTexto);

  if (!values.mes.trim() || !values.anio.trim() || !horasTexto || !montoTexto) {
    return { error: 'Complete todos los campos obligatorios marcados con *.' };
  }

  if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
    return { error: 'Seleccione un mes válido (1 a 12).' };
  }

  if (!Number.isInteger(anio) || anio < 2000 || anio > 2150) {
    return { error: 'Ingrese un año válido entre 2000 y 2150.' };
  }

  if (!DECIMAL_MAX_2.test(horasTexto) || !Number.isFinite(horas) || horas < 0 || horas > MAX_HORAS) {
    return { error: 'Las horas deben ser un número mayor o igual a 0 con máximo 2 decimales.' };
  }

  if (!DECIMAL_MAX_2.test(montoTexto) || !Number.isFinite(monto) || monto < 0 || monto > MAX_MONTO) {
    return { error: 'El monto debe ser un número mayor o igual a 0 con máximo 2 decimales.' };
  }

  if (
    (porcentajeTexto !== '' && !DECIMAL_MAX_2.test(porcentajeTexto)) ||
    !Number.isFinite(porcentajeCobro) ||
    porcentajeCobro < 0 ||
    porcentajeCobro > 100
  ) {
    return { error: 'El porcentaje de cobro debe estar entre 0 y 100 con máximo 2 decimales.' };
  }

  const observacionesLimpias = values.observaciones.trim();

  return {
    payload: {
      mes,
      anio,
      horas,
      monto,
      porcentajeCobro,
      observaciones: observacionesLimpias.length > 0 ? observacionesLimpias : null,
    },
  };
}

interface DesgloseFormProps {
  formId: string;
  values: DesgloseFormValues;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  disabled: boolean;
}

export function DesgloseForm({
  formId,
  values,
  onChange,
  onSubmit,
  disabled,
}: DesgloseFormProps) {
  const montoNumerico = values.monto.trim() === '' ? 0 : Number(values.monto);
  const { iva, total } = calcularTotalesDesglose(montoNumerico);

  return (
    <form id={formId} onSubmit={onSubmit} noValidate>
      <div className="row g-3">
        <FormSelectField
          id="mes"
          name="mes"
          label="Mes"
          required
          value={values.mes}
          onChange={onChange}
          options={OPCIONES_MESES}
          placeholderOption="Seleccione un mes"
          disabled={disabled}
          colClassName="col-md-4"
        />

        <div className="col-md-4">
          <label htmlFor="anio" className="form-label fw-bold mb-1 crud-form-label">
            Año <span className="text-danger">*</span>
          </label>
          <input
            id="anio"
            name="anio"
            type="number"
            min={2000}
            max={2150}
            step={1}
            className="form-control"
            value={values.anio}
            onChange={onChange}
            disabled={disabled}
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="horas" className="form-label fw-bold mb-1 crud-form-label">
            Horas <span className="text-danger">*</span>
          </label>
          <input
            id="horas"
            name="horas"
            type="number"
            min={0}
            step="0.01"
            className="form-control"
            value={values.horas}
            onChange={onChange}
            disabled={disabled}
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="monto" className="form-label fw-bold mb-1 crud-form-label">
            Monto <span className="text-danger">*</span>
          </label>
          <input
            id="monto"
            name="monto"
            type="number"
            min={0}
            step="0.01"
            className="form-control"
            value={values.monto}
            onChange={onChange}
            disabled={disabled}
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="iva" className="form-label fw-bold mb-1 crud-form-label">
            IVA (13%)
          </label>
          <input
            id="iva"
            name="iva"
            type="text"
            className="form-control bg-light"
            value={formatoDecimal.format(iva)}
            readOnly
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="total" className="form-label fw-bold mb-1 crud-form-label">
            Total (Monto + IVA)
          </label>
          <input
            id="total"
            name="total"
            type="text"
            className="form-control bg-light"
            value={formatoDecimal.format(total)}
            readOnly
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="porcentajeCobro" className="form-label fw-bold mb-1 crud-form-label">
            Porcentaje de cobro (%)
          </label>
          <input
            id="porcentajeCobro"
            name="porcentajeCobro"
            type="number"
            min={0}
            max={100}
            step="0.01"
            className="form-control"
            value={values.porcentajeCobro}
            onChange={onChange}
            disabled={disabled}
          />
        </div>

        <div className="col-12">
          <label htmlFor="observaciones" className="form-label fw-bold mb-1 crud-form-label">
            Observaciones
          </label>
          <textarea
            id="observaciones"
            name="observaciones"
            className="form-control"
            rows={3}
            maxLength={500}
            value={values.observaciones}
            onChange={onChange}
            disabled={disabled}
          />
        </div>
      </div>
    </form>
  );
}
