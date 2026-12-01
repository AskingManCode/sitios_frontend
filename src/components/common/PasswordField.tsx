import type { ChangeEvent } from 'react';
import { PasswordInput } from './PasswordInput';

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  autoComplete?: string;
  maxLength?: number;
  disabled?: boolean;
  colClassName?: string;
}

/**
 * Campo de contraseña reutilizable con etiqueta CRUD y botón Mostrar/Ocultar.
 */
export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  required = false,
  autoComplete,
  maxLength,
  disabled = false,
  colClassName = 'col-md-6',
}: PasswordFieldProps) {
  return (
    <div className={colClassName}>
      <label htmlFor={id} className="form-label fw-bold mb-1 crud-form-label">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <PasswordInput
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        maxLength={maxLength}
        disabled={disabled}
      />
    </div>
  );
}
