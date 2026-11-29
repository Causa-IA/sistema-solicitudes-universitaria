// Configuración central del frontend
export const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

// Nombres de rol tal como los devuelve el backend (campo "rol" del login)
export const ROLES = {
  ADMIN: 'Administrador',
  ESTUDIANTE: 'Estudiante',
  FUNCIONARIO: 'Funcionario',
  SUPERVISOR: 'Supervisor'
};

// IDs de la tabla "roles". El backend solo expone id_rol en /usuarios/,
// por eso se necesita este mapa. VERIFICAR que coincidan con tu base de datos.
export const ROL_IDS = {
  Administrador: 1,
  Estudiante: 2,
  Funcionario: 3,
  Supervisor: 4
};

export const nombreRol = (idRol) =>
  Object.entries(ROL_IDS).find(([, id]) => id === idRol)?.[0] ?? `Rol #${idRol}`;

export const PRIORIDADES = ['BAJA', 'MEDIA', 'ALTA'];
