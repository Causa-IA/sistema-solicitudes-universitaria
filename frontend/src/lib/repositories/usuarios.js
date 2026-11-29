import { request } from '../http.js';

export const usuariosRepo = {
  listar: () => request('/usuarios/'),
  obtener: (id) => request(`/usuarios/${id}`),
  crear: (datos) => request('/usuarios/', { method: 'POST', body: datos }),
  actualizar: (id, datos) => request(`/usuarios/${id}`, { method: 'PUT', body: datos })
};
