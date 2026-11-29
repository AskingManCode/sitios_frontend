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

/**
 * Modal global reutilizable para notificaciones al usuario con estética neutra
 * (sin colores de alerta en encabezado o botones para mantener la paleta del sistema).
 */
export function MessageModal({
  show,
  title = 'Mensaje',
  message,
  onClose,
}: MessageModalProps) {
  return (
    <Modal show={show} onHide={onClose} centered aria-labelledby="modalMensajeLabel">
      <Modal.Header id="modalMensajeHeader" closeButton>
        <Modal.Title as="h5" id="modalMensajeLabel" className="text-dark fw-semibold">
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body id="modalMensajeBody" className="text-body">
        {message}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Aceptar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
