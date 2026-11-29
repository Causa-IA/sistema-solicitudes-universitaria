import { request } from '../http.js';

export const categoriasRepo = {
  listar: () => request('/categorias/'),
  obtener: (id) => request(`/categorias/${id}`),
  crear: (datos) => request('/categorias/', { method: 'POST', body: datos }),
  actualizar: (id, datos) => request(`/categorias/${id}`, { method: 'PUT', body: datos })
};
