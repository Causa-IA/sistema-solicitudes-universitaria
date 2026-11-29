import { request } from '../http.js';

export const notificacionesRepo = {
  listar: () => request('/notificaciones/'),
  marcar: (id, leida) => request(`/notificaciones/${id}`, { method: 'PUT', body: { leida } })
};
