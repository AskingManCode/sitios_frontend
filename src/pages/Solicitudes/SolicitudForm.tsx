import type { ChangeEvent, FormEvent } from 'react';
import { FormField, FormSelectField, type SelectOption } from '../../components/common';

export interface SolicitudFormValues {
  consecutivoOficio: string;
  titulo: string;
  idRepresentante: string;
  codigoEstado: string;
  fechaIngreso: string;
  fechaRespuesta: string;
  fechaInicio: string;
  documentoRespuesta: string;
  documentoInicio: string;
  descripcion: string;
  observaciones: string;
}

interface SolicitudFormProps {
  formId: string;
  values: SolicitudFormValues;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  representantesOptions: SelectOption[];
  estadosOptions: SelectOption[];
  cargandoRepresentantes: boolean;
  cargandoEstados?: boolean;
  estadoDisabled?: boolean;
  disabled: boolean;
}

export function SolicitudForm({
  formId,
  values,
  onChange,
  onSubmit,
  representantesOptions,
  estadosOptions,
  cargandoRepresentantes,
  cargandoEstados = false,
  estadoDisabled = false,
  disabled,
}: SolicitudFormProps) {
  return (
    <form id={formId} onSubmit={onSubmit} noValidate>
      <div className="row g-3">
        <FormField
          id="consecutivoOficio"
          name="consecutivoOficio"
          label="Consecutivo de oficio"
          required
          maxLength={50}
          value={values.consecutivoOficio}
          onChange={onChange}
          disabled={disabled}
        />

        <FormField
          id="titulo"
          name="titulo"
          label="Título de la solicitud"
          required
          maxLength={200}
          value={values.titulo}
          onChange={onChange}
          disabled={disabled}
        />

        <FormSelectField
          id="idRepresentante"
          name="idRepresentante"
          label="Representante"
          required
          value={values.idRepresentante}
          onChange={onChange}
          options={representantesOptions}
          placeholderOption="Seleccione un representante"
          disabled={cargandoRepresentantes || disabled}
        />

        <FormSelectField
          id="codigoEstado"
          name="codigoEstado"
          label="Estado de la solicitud"
          required={!estadoDisabled}
          value={values.codigoEstado}
          onChange={onChange}
          options={estadosOptions}
          disabled={estadoDisabled || cargandoEstados || disabled}
        />

        <FormField
          id="fechaIngreso"
          name="fechaIngreso"
          label="Fecha de ingreso"
          type="date"
          required
          value={values.fechaIngreso}
          onChange={onChange}
          disabled={disabled}
          colClassName="col-md-4"
        />

        <FormField
          id="fechaRespuesta"
          name="fechaRespuesta"
          label="Fecha de respuesta"
          type="date"
          value={values.fechaRespuesta}
          onChange={onChange}
          disabled={disabled}
          colClassName="col-md-4"
        />

        <FormField
          id="fechaInicio"
          name="fechaInicio"
          label="Fecha de inicio"
          type="date"
          value={values.fechaInicio}
          onChange={onChange}
          disabled={disabled}
          colClassName="col-md-4"
        />

        <FormField
          id="documentoRespuesta"
          name="documentoRespuesta"
          label="Documento de respuesta"
          maxLength={255}
          value={values.documentoRespuesta}
          onChange={onChange}
          disabled={disabled}
        />

        <FormField
          id="documentoInicio"
          name="documentoInicio"
          label="Documento de inicio"
          maxLength={255}
          value={values.documentoInicio}
          onChange={onChange}
          disabled={disabled}
        />

        <div className="col-12">
          <label htmlFor="descripcion" className="form-label fw-bold mb-1 crud-form-label">
            Descripción
          </label>
          <textarea
            id="descripcion"
            name="descripcion"
            className="form-control"
            rows={3}
            value={values.descripcion}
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
            value={values.observaciones}
            onChange={onChange}
            disabled={disabled}
          />
        </div>
      </div>
    </form>
  );
}
