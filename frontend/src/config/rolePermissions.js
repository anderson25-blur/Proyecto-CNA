export const ROLE_LABELS = {
  ROLE_ADMIN: 'Administrador',
  ROLE_OPERADOR: 'Operador',
  ROLE_CONSULTA: 'Consulta',
};

export const rolePermissions = {
  ROLE_ADMIN: {
    pages: ['dashboard', 'inscripciones', 'programas', 'convocatorias', 'usuarios'],
    canEdit: true,
    canAnular: true,
    canDelete: true,
    canExport: true,
  },
  ROLE_OPERADOR: {
    pages: ['dashboard', 'inscripciones'],
    canEdit: true,
    canAnular: true,
    canDelete: false,
    canExport: true,
  },
  ROLE_CONSULTA: {
    pages: ['dashboard', 'inscripciones'],
    canEdit: false,
    canAnular: false,
    canDelete: false,
    canExport: true,
  },
};

export function permissionsFor(rol) {
  return rolePermissions[rol] ?? {
    pages: [],
    canEdit: false,
    canAnular: false,
    canDelete: false,
    canExport: false,
  };
}
