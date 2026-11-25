import type { AdminRole } from '../auth/types';

export type NavItem = {
  id: string;
  label: string;
  path: string;
  group: 'content' | 'management';
  // `undefined` = visible para todos; 'admin' = solo admin.
  requireRole?: AdminRole;
  // Nombre del SVG; lo renderiza NavIcon.
  icon: NavIconName;
};

export type NavIconName =
  | 'dashboard'
  | 'catalog'
  | 'tags'
  | 'allies'
  | 'cases'
  | 'videos'
  | 'pin'
  | 'hero'
  | 'settings'
  | 'inbox'
  | 'user';

export const NAV: NavItem[] = [
  { id: 'resumen',      label: 'Resumen',               path: '/admin',              group: 'content',    icon: 'dashboard' },
  { id: 'catalogo',     label: 'Catálogo',              path: '/admin/catalogo',     group: 'content',    icon: 'catalog' },
  { id: 'categorias',   label: 'Categorías y marcas',   path: '/admin/categorias',   group: 'content',    icon: 'tags' },
  { id: 'aliados',      label: 'Aliados',               path: '/admin/aliados',      group: 'content',    icon: 'allies' },
  { id: 'operaciones',  label: 'Operaciones críticas',  path: '/admin/operaciones',  group: 'content',    icon: 'cases' },
  { id: 'videos',       label: 'Videos',                path: '/admin/videos',       group: 'content',    icon: 'videos' },
  { id: 'sedes',        label: 'Sedes',                 path: '/admin/sedes',        group: 'content',    icon: 'pin' },
  { id: 'hero',         label: 'Hero y banners',        path: '/admin/hero',         group: 'content',    icon: 'hero' },
  { id: 'ajustes',      label: 'Textos y ajustes',      path: '/admin/ajustes',      group: 'content',    icon: 'settings' },
  { id: 'solicitudes',  label: 'Solicitudes',           path: '/admin/solicitudes',  group: 'management', requireRole: 'admin', icon: 'inbox' },
  { id: 'usuarios',     label: 'Usuarios',              path: '/admin/usuarios',     group: 'management', requireRole: 'admin', icon: 'user' },
];
