// TODO: Reemplazar por llamadas al servicio de API (/api/v1/usuarios y /api/v1/catalogos/estados-usuario)

export const ESTADOS_USUARIO_MOCK = [
  { codigoEstado: 'ACTIVO', nombre: 'Activo' },
  { codigoEstado: 'INACTIVO', nombre: 'Inactivo' },
  { codigoEstado: 'BLOQUEADO', nombre: 'Bloqueado' },
];

export const USUARIOS_MOCK = [
  {
    idUsuario: 1,
    nombreUsuario: 'admin',
    nombreCompleto: 'Administrador del Sistema',
    correo: 'admin@publicasa.cr',
    codigoEstado: 'ACTIVO',
    estado: 'Activo',
  },
  {
    idUsuario: 2,
    nombreUsuario: 'jburgos',
    nombreCompleto: 'Javier Burgos Jiménez',
    correo: 'jburgos@publicasa.cr',
    codigoEstado: 'ACTIVO',
    estado: 'Activo',
  },
  {
    idUsuario: 3,
    nombreUsuario: 'mrojas',
    nombreCompleto: 'María Fernanda Rojas',
    correo: 'mrojas@publicasa.cr',
    codigoEstado: 'ACTIVO',
    estado: 'Activo',
  },
  {
    idUsuario: 4,
    nombreUsuario: 'calvarado',
    nombreCompleto: 'Carlos Alvarado Solano',
    correo: 'calvarado@publicasa.cr',
    codigoEstado: 'INACTIVO',
    estado: 'Inactivo',
  },
  {
    idUsuario: 5,
    nombreUsuario: 'amorales',
    nombreCompleto: 'Alejandro Morales Vega',
    correo: 'amorales@publicasa.cr',
    codigoEstado: 'BLOQUEADO',
    estado: 'Bloqueado',
  },
  {
    idUsuario: 6,
    nombreUsuario: 'lgomez',
    nombreCompleto: 'Lucía Gómez Chaves',
    correo: 'lgomez@publicasa.cr',
    codigoEstado: 'ACTIVO',
    estado: 'Activo',
  },
];
