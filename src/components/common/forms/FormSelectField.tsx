import type { ChangeEvent } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

interface FormSelectFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  options: SelectOption[];
  required?: boolean;
  disabled?: boolean;
  placeholderOption?: string;
  colClassName?: string;
}

/**
 * Selector reutilizable para formularios CRUD con etiqueta e indicador de requerido.
 */
export function FormSelectField({
  id,
  name,
  label,
  value,
  onChange,
  options,
  required = false,
  disabled = false,
  placeholderOption,
  colClassName = 'col-md-6',
}: FormSelectFieldProps) {
  return (
    <div className={colClassName}>
      <label htmlFor={id} className="form-label fw-bold mb-1 crud-form-label">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <select
        id={id}
        name={name}
        className="form-select"
        value={value}
        onChange={onChange}
        disabled={disabled}
      >
        {placeholderOption && <option value="">{placeholderOption}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
