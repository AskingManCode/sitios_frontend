interface StatusBadgeProps {
  label: string;
  badgeClass: string;
  iconClass?: string;
}

/**
 * Insignia pill reutilizable con icono opcional para mostrar el estado de un registro.
 */
export function StatusBadge({ label, badgeClass, iconClass }: StatusBadgeProps) {
  return (
    <span className={`badge rounded-pill ${badgeClass}`.trim()}>
      {iconClass && <i className={`bi ${iconClass} me-1`} aria-hidden="true" />}
      {label}
    </span>
  );
}
