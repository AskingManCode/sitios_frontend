import type { ReactNode } from 'react';
import { Button, Modal } from 'react-bootstrap';

export type MessageModalVariant = 'info' | 'success' | 'error' | 'warning';

interface MessageModalProps {
  show: boolean;
  title?: string;
  message: ReactNode;
  variant?: MessageModalVariant;
  onClose: () => void;
}

const HEADER_VARIANT_CLASSES: Record<MessageModalVariant, string> = {
  info: '',
  success: 'bg-success text-white',
  error: 'bg-danger text-white',
  warning: 'bg-warning',
};

export function MessageModal({
  show,
  title = 'Mensaje',
  message,
  variant = 'info',
  onClose,
}: MessageModalProps) {
  const headerClass = HEADER_VARIANT_CLASSES[variant];
  const closeVariant = variant === 'success' || variant === 'error' ? 'white' : undefined;

  return (
    <Modal show={show} onHide={onClose} centered aria-labelledby="modalMensajeLabel">
      <Modal.Header
        id="modalMensajeHeader"
        className={headerClass}
        closeButton
        closeVariant={closeVariant}
      >
        <Modal.Title as="h5" id="modalMensajeLabel">
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body id="modalMensajeBody">{message}</Modal.Body>
      <Modal.Footer>
        <Button variant="primary" onClick={onClose}>
          Aceptar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
