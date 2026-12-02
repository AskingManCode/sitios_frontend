import { useEffect, useMemo, useState } from 'react';
import type { SelectOption } from '../components/common';
import { useNotification } from '../context/NotificationContext';
import { listarEstadosUsuario, type EstadoUsuario } from '../services/estadosUsuarioService';

/**
 * Carga y expone el catálogo de estados de usuario junto con sus mapas/opciones memoizados.
 */
export function useEstadosUsuario() {
  const { notifyApiError } = useNotification();
  const [estados, setEstados] = useState<EstadoUsuario[]>([]);
  const [cargandoEstados, setCargandoEstados] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setCargandoEstados(true);
    listarEstadosUsuario()
      .then((data) => {
        if (!cancelled) setEstados(data);
      })
      .catch((error) => {
        if (!cancelled) {
          notifyApiError(error, 'No se pudieron cargar los estados de usuario.');
        }
      })
      .finally(() => {
        if (!cancelled) setCargandoEstados(false);
      });

    return () => {
      cancelled = true;
    };
  }, [notifyApiError]);

  const opcionesEstado = useMemo<SelectOption[]>(
    () =>
      estados.map((est) => ({
        value: est.codigoEstado,
        label: est.nombre,
      })),
    [estados],
  );

  const mapaEstados = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const est of estados) {
      mapa.set(String(est.codigoEstado).toUpperCase(), est.nombre);
    }
    return mapa;
  }, [estados]);

  return {
    estados,
    cargandoEstados,
    opcionesEstado,
    mapaEstados,
  };
}
