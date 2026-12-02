import axios from 'axios';
import { clearStoredSession, getAccessToken } from '../utils/authStorage';

const DEFAULT_API_BASE_URL = import.meta.env.DEV
  ? 'http://localhost:3000/api/v1'
  : 'https://sitios.pymes-cr.com/api/v1';

/** URL base del API. Configurable con `VITE_API_URL` (ver `.env.example`). */
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

/** Evento global emitido cuando el API responde 401 (sesión inválida/expirada). */
export const SESSION_EXPIRED_EVENT = 'publicasa:session-expired';

/**
 * Cliente Axios compartido por todos los servicios del frontend.
 * - Adjunta automáticamente `Authorization: Bearer <token>`.
 * - Ante un 401 en endpoints protegidos limpia la sesión y notifica al AuthContext.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url: string = error?.config?.url ?? '';
    if (status === 401 && !url.includes('/auth/login')) {
      clearStoredSession();
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  },
);
