import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  MessageModal,
  type MessageModalVariant,
} from '../components/common/MessageModal';

interface NotificationOptions {
  title?: string;
  message: ReactNode;
  variant?: MessageModalVariant;
}

interface NotificationContextValue {
  showMessage: (
    messageOrOptions: ReactNode | NotificationOptions,
    title?: string,
  ) => void;
  closeMessage: () => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined,
);

function isNotificationOptions(
  value: ReactNode | NotificationOptions,
): value is NotificationOptions {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    'message' in value
  );
}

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
    (messageOrOptions: ReactNode | NotificationOptions, title?: string) => {
      if (isNotificationOptions(messageOrOptions)) {
        setState({
          show: true,
          title: messageOrOptions.title ?? 'Mensaje',
          message: messageOrOptions.message,
        });
        return;
      }

      setState({
        show: true,
        title: title ?? 'Mensaje',
        message: messageOrOptions,
      });
    },
    [],
  );

  const closeMessage = useCallback(() => {
    setState((prev) => ({ ...prev, show: false }));
  }, []);

  const value = useMemo(
    () => ({ showMessage, closeMessage }),
    [showMessage, closeMessage],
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
