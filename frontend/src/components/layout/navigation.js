import { ClipboardList, GraduationCap, LayoutDashboard, Megaphone, Users } from 'lucide-react';

export const NAV_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, key: 'dashboard', section: 'Gestión' },
  { to: '/admin/inscripciones', label: 'Inscripciones', icon: ClipboardList, key: 'inscripciones', section: 'Gestión' },
  { to: '/admin/programas', label: 'Programas de Estudio', icon: GraduationCap, key: 'programas', section: 'Administración' },
  { to: '/admin/convocatorias', label: 'Convocatorias', icon: Megaphone, key: 'convocatorias', section: 'Administración' },
  { to: '/admin/usuarios', label: 'Usuarios', icon: Users, key: 'usuarios', section: 'Administración' },
];

export function linkForPath(pathname) {
  return NAV_LINKS.find((link) => pathname.startsWith(link.to)) || NAV_LINKS[0];
}
