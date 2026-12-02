import { apiClient } from './apiClient';

export interface UsuarioSesion {
  idUsuario: number;
  nombreUsuario: string;
  nombreCompleto: string;
  correo: string;
  codigoEstado: string;
}

export interface SesionGuardada {
  accessToken: string;
  usuario: UsuarioSesion;
}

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
