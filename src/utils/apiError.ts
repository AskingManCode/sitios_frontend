import axios from 'axios';

/**
 * Extrae un mensaje legible desde un error del API (NestJS devuelve
 * `{ statusCode, message, error }`, donde `message` puede ser string o string[]).
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = 'Ocurrió un error inesperado. Intente nuevamente.',
): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'No fue posible conectar con el servidor. Verifique su conexión.';
    }
    const data = error.response.data as { message?: string | string[] } | undefined;
    const message = data?.message;
    if (Array.isArray(message) && message.length > 0) return message.join('\n');
    if (typeof message === 'string' && message.trim()) return message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/** Devuelve el código HTTP del error del API, si existe. */
export function getApiErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

/** Clasifica el título del modal según el código HTTP de respuesta del API. */
export function getApiErrorTitle(error: unknown): 'Advertencia' | 'Error' {
  const status = getApiErrorStatus(error);
  return status === 400 || status === 404 || status === 409 ? 'Advertencia' : 'Error';
}

/** Indica si la petición HTTP fue cancelada intencionalmente (p. ej. vía AbortController). */
export function isApiRequestCanceled(error: unknown): boolean {
  return axios.isCancel(error);
}
