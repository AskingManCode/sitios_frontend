import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { MessageModal } from '../components/common/modals/MessageModal';
import { getApiErrorMessage, getApiErrorTitle } from '../utils/apiError';

interface NotificationContextValue {
  showMessage: (message: ReactNode, title?: string) => void;
  notifyApiError: (error: unknown, fallback?: string, title?: string) => void;
  closeMessage: () => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined,
);

/**
 * Proveedor global de notificaciones mediante modal neutro sin color.
 */
export function NotificationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{
    show: boolean;
    title: string;
    message: ReactNode;
  }>({
    show: false,
    title: 'Mensaje',
    message: '',
  });

  const showMessage = useCallback(
    (message: ReactNode, title = 'Mensaje') => {
      setState({
        show: true,
        title,
        message,
      });
    },
    [],
  );

  const notifyApiError = useCallback(
    (error: unknown, fallback?: string, title?: string) => {
      showMessage(getApiErrorMessage(error, fallback), title ?? getApiErrorTitle(error));
    },
    [showMessage],
  );

  const closeMessage = useCallback(() => {
    setState((prev) => ({ ...prev, show: false }));
  }, []);

  const value = useMemo(
    () => ({ showMessage, notifyApiError, closeMessage }),
    [showMessage, notifyApiError, closeMessage],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <MessageModal
        show={state.show}
        title={state.title}
        message={state.message}
        onClose={closeMessage}
      />
    </NotificationContext.Provider>
  );
}

/**
 * Hook para disparar notificaciones modales neutras desde cualquier página o componente.
 */
export function useNotification(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      'useNotification debe utilizarse dentro de NotificationProvider.',
    );
  }
  return ctx;
}
