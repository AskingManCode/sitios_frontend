import { Button, Modal } from 'react-bootstrap';

interface ConfirmDeleteModalProps {
  show: boolean;
  title?: string;
  message: string;
  itemLabel?: string;
  warningText?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Modal neutro reutilizable para confirmar la eliminación de un registro.
 */
export function ConfirmDeleteModal({
  show,
  title = 'Confirmar Eliminación',
  message,
  itemLabel,
  warningText = 'Esta acción no se puede deshacer.',
  confirmLabel = 'Eliminar',
  cancelLabel = 'Cancelar',
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <Modal show={show} onHide={loading ? undefined : onCancel} centered aria-labelledby="modalEliminarLabel">
      <Modal.Header closeButton={!loading}>
        <Modal.Title as="h5" id="modalEliminarLabel" className="text-dark fw-semibold">
          <i className="bi bi-exclamation-triangle me-2" aria-hidden="true" />
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="mb-2">{message}</p>
        {itemLabel && <p className="fw-bold mb-0">{itemLabel}</p>}
        {warningText && <small className="text-muted">{warningText}</small>}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          <i className="bi bi-x-lg me-1" aria-hidden="true" />
          {cancelLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? (
            <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
          ) : (
            <i className="bi bi-trash-fill me-1" aria-hidden="true" />
          )}
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
