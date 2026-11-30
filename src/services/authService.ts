import { apiClient } from './apiClient';
import type { SesionGuardada, UsuarioSesion } from '../utils/authStorage';

export interface LoginRequest {
  nombreUsuario: string;
  contrasena: string;
}

/** POST /auth/login → `{ accessToken, usuario }` */
export async function login(credenciales: LoginRequest): Promise<SesionGuardada> {
  const { data } = await apiClient.post<SesionGuardada>('/auth/login', credenciales);
  return data;
}

/** GET /auth/perfil → datos del usuario autenticado (valida el token). */
export async function obtenerPerfil(): Promise<UsuarioSesion> {
  const { data } = await apiClient.get<UsuarioSesion>('/auth/perfil');
  return data;
}
