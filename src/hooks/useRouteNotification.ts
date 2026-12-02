import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';

export interface RouteNotification {
  title?: string;
  message: string;
}

export interface RouteNotificationState {
  notification?: RouteNotification;
}

/** Construye el estado de ruta estándar para mostrar una notificación tras navegar. */
export function createRouteNotificationState(
  message: string,
  title = 'Mensaje',
): RouteNotificationState {
  return { notification: { title, message } };
}

/**
 * Consume una notificación enviada mediante `location.state.notification`
 * (por ejemplo tras crear o editar un registro) y limpia el estado de la ruta.
 */
export function useRouteNotification(): void {
  const location = useLocation();
  const navigate = useNavigate();
  const { showMessage } = useNotification();

  useEffect(() => {
    const notification = (location.state as RouteNotificationState | null)?.notification;
    if (notification?.message) {
      showMessage(notification.message, notification.title ?? 'Mensaje');
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate, showMessage]);
}
