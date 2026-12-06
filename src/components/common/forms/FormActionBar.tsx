import { Link } from 'react-router-dom';

interface FormActionBarProps {
  backTo: string;
  formId: string;
  backTitle?: string;
  backAriaLabel?: string;
  saveTitle?: string;
  saveAriaLabel?: string;
  saveDisabled?: boolean;
  saving?: boolean;
}

/**
 * Barra superior reutilizable con botones circulares de Regresar y Guardar para formularios CRUD.
 */
export function FormActionBar({
  backTo,
  formId,
  backTitle = 'Regresar',
  backAriaLabel = 'Regresar al listado',
  saveTitle = 'Guardar',
  saveAriaLabel = 'Guardar cambios',
  saveDisabled = false,
  saving = false,
}: FormActionBarProps) {
  return (
    <div className="d-flex gap-2 mb-3">
      <Link
        to={backTo}
        className="btn btn-accion rounded-circle"
        aria-label={backAriaLabel}
        title={backTitle}
      >
        <i className="bi bi-arrow-left" aria-hidden="true" />
      </Link>
      <button
        type="submit"
        form={formId}
        className="btn btn-accion rounded-circle"
        aria-label={saveAriaLabel}
        title={saveTitle}
        disabled={saving || saveDisabled}
      >
        {saving ? (
          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
        ) : (
          <i className="bi bi-floppy-fill" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
