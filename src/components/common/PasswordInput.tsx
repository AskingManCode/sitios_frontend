import { useState, type ChangeEvent } from 'react';

interface PasswordInputProps {
  id: string;
  name: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  autoComplete?: string;
  maxLength?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * Campo de contraseña reutilizable con botón Mostrar/Ocultar
 * (mismo patrón que Login y Usuarios del legado).
 */
export function PasswordInput({
  id,
  name,
  value,
  onChange,
  autoComplete,
  maxLength,
  disabled,
  className = 'form-control',
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="input-group">
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        className={className}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        maxLength={maxLength}
        disabled={disabled}
      />
      <button
        className="btn btn-outline-secondary"
        type="button"
        title="Mostrar/Ocultar contraseña"
        aria-label="Mostrar u ocultar contraseña"
        aria-controls={id}
        onClick={() => setVisible((prev) => !prev)}
      >
        <i className={`bi ${visible ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} aria-hidden="true" />
      </button>
    </div>
  );
}
