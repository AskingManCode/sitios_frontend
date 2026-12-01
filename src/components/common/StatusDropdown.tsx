import { Dropdown } from 'react-bootstrap';

export interface StatusDropdownOption {
  value: string;
  label: string;
  badgeClass: string;
}

interface StatusDropdownProps {
  id: string;
  title?: string;
  ariaLabel: string;
  currentValue: string;
  options: StatusDropdownOption[];
  onSelect: (option: StatusDropdownOption) => void;
  disabled?: boolean;
}

/**
 * Menú desplegable circular reutilizable para cambiar el estado de un registro en tabla.
 */
export function StatusDropdown({
  id,
  title = 'Cambiar estado',
  ariaLabel,
  currentValue,
  options,
  onSelect,
  disabled = false,
}: StatusDropdownProps) {
  const valorActual = String(currentValue ?? '').toUpperCase();

  return (
    <Dropdown align="end">
      <Dropdown.Toggle
        bsPrefix="btn"
        className="btn btn-sm rounded-circle btn-accion dropdown-toggle"
        id={id}
        title={title}
        aria-label={ariaLabel}
        disabled={disabled}
      >
        <i className="bi bi-arrow-left-right" aria-hidden="true" />
      </Dropdown.Toggle>

      <Dropdown.Menu className="shadow-sm crud-dropdown-menu">
        {options.map((option) => {
          const isActive = option.value.toUpperCase() === valorActual;

          return (
            <Dropdown.Item
              key={option.value}
              as="button"
              type="button"
              className={isActive ? 'active-state' : ''}
              disabled={isActive || disabled}
              aria-current={isActive ? 'true' : undefined}
              onClick={() => onSelect(option)}
            >
              <span className={`badge rounded-pill ${option.badgeClass} me-2`}>&nbsp;</span>
              {option.label}
              {isActive && <i className="bi bi-check-lg ms-auto" aria-hidden="true" />}
            </Dropdown.Item>
          );
        })}
      </Dropdown.Menu>
    </Dropdown>
  );
}
