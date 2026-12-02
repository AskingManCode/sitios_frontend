import { Link } from 'react-router-dom';

interface ActionIconButtonProps {
  to?: string;
  onClick?: () => void;
  iconClass: string;
  title: string;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Botón circular reutilizable de acción en tablas (renderiza Link si recibe `to` o button si recibe `onClick`).
 */
export function ActionIconButton({
  to,
  onClick,
  iconClass,
  title,
  ariaLabel,
  disabled = false,
  className = '',
}: ActionIconButtonProps) {
  const classes = `btn btn-sm rounded-circle btn-accion ${className}`.trim();

  if (to && !disabled) {
    return (
      <Link to={to} className={classes} aria-label={ariaLabel} title={title}>
        <i className={`bi ${iconClass}`} aria-hidden="true" />
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      aria-label={ariaLabel}
      title={title}
      disabled={disabled}
      onClick={onClick}
    >
      <i className={`bi ${iconClass}`} aria-hidden="true" />
    </button>
  );
}
