import { Button, Modal } from 'react-bootstrap';

interface ConfirmDeleteModalProps {
  show: boolean;
  title?: string;
  message?: string;
  itemLabel?: string;
  warningText?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const DEFAULT_DELETE_MESSAGE = '¿Realmente desea eliminar el elemento seleccionado?';

/**
 * Modal neutro reutilizable para confirmar la eliminación de un registro,
 * siguiendo la misma estética neutra y sin iconos que `MessageModal`.
 */
export function ConfirmDeleteModal({
  show,
  title = 'Confirmar Eliminación',
  message = DEFAULT_DELETE_MESSAGE,
  itemLabel,
  warningText = 'Esta acción no se puede deshacer.',
  confirmLabel = 'Si',
  cancelLabel = 'No',
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <Modal show={show} onHide={loading ? undefined : onCancel} centered aria-labelledby="modalEliminarLabel">
      <Modal.Header id="modalEliminarHeader" closeButton={!loading}>
        <Modal.Title as="h5" id="modalEliminarLabel" className="text-dark fw-semibold">
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body id="modalEliminarBody" className="text-body">
        <p className="mb-2">{message}</p>
        {itemLabel && <p className="fw-bold mb-0">{itemLabel}</p>}
        {warningText && <small className="text-muted">{warningText}</small>}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading && (
            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
          )}
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
