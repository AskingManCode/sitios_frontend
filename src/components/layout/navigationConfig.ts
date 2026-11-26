export interface NavLeafItem {
  type?: 'item';
  to: string;
  label: string;
  icon?: string;
  end?: boolean;
}

export interface NavGroupItem {
  type: 'group';
  id: string;
  label: string;
  icon: string;
  basePath: string;
  items: NavLeafItem[];
}

export type NavEntry = NavLeafItem | NavGroupItem;

export const BRAND_NAME = 'Pública S.A.';

export const SIDEBAR_NAVIGATION: NavEntry[] = [
  {
    type: 'item',
    to: '/',
    label: 'Inicio',
    icon: 'bi-house',
    end: true,
  },
  {
    type: 'group',
    id: 'collapseReportes',
    label: 'Reportes',
    icon: 'bi-clipboard-data',
    basePath: '/reportes',
    items: [
      {
        to: '/reportes/solicitudes',
        label: 'Solicitudes',
        end: false,
      },
      {
        to: '/reportes/tareas',
        label: 'Tareas por usuario',
        end: true,
      },
      {
        to: '/reportes/tareas/por-solicitud',
        label: 'Tareas por solicitud',
        end: true,
      },
    ],
  },
  {
    type: 'item',
    to: '/solicitudes',
    label: 'Solicitudes',
    icon: 'bi-ticket-perforated',
    end: false,
  },
  {
    type: 'item',
    to: '/representantes',
    label: 'Representantes',
    icon: 'bi-person-vcard',
    end: false,
  },
  {
    type: 'item',
    to: '/estados',
    label: 'Estados',
    icon: 'bi-exclamation-circle',
    end: false,
  },
  {
    type: 'item',
    to: '/usuarios',
    label: 'Usuarios',
    icon: 'bi-person',
    end: false,
  },
];

const ROUTE_TITLES: Array<{ prefix: string; title: string }> = [
  { prefix: '/reportes/tareas/por-solicitud', title: 'Tareas por solicitud' },
  { prefix: '/reportes/tareas', title: 'Tareas por usuario' },
  { prefix: '/reportes/solicitudes', title: 'Reporte de solicitudes' },
  { prefix: '/reportes', title: 'Reportes' },
  { prefix: '/solicitudes', title: 'Solicitudes' },
  { prefix: '/representantes', title: 'Representantes' },
  { prefix: '/estados', title: 'Estados' },
  { prefix: '/usuarios', title: 'Usuarios' },
];

export function getPageTitle(pathname: string): string {
  if (pathname === '/' || pathname === '') {
    return BRAND_NAME;
  }

  const matched = ROUTE_TITLES.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`),
  );

  return matched ? `${matched.title} - ${BRAND_NAME}` : BRAND_NAME;
}
