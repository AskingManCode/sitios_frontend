import type { ChangeEvent } from 'react';

interface FormFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  required?: boolean;
  maxLength?: number;
  readOnly?: boolean;
  disabled?: boolean;
  placeholder?: string;
  autoComplete?: string;
  colClassName?: string;
}

/**
 * Campo de formulario reutilizable con etiqueta estilizada e indicador opcional de requerido.
 */
export function FormField({
  id,
  name,
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  maxLength,
  readOnly = false,
  disabled = false,
  placeholder,
  autoComplete,
  colClassName = 'col-md-6',
}: FormFieldProps) {
  return (
    <div className={colClassName}>
      <label htmlFor={id} className="form-label fw-bold mb-1 crud-form-label">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        className="form-control"
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
    </div>
  );
}
