import { request } from '../http.js';

export const solicitudesRepo = {
  listar: () => request('/solicitudes/'),
  obtener: (id) => request(`/solicitudes/${id}`),
  crear: (datos) => request('/solicitudes/', { method: 'POST', body: datos }),
  actualizar: (id, datos) => request(`/solicitudes/${id}`, { method: 'PUT', body: datos }),
  asignar: (id, idFuncionario) =>
    request(`/solicitudes/${id}/asignar`, { method: 'PUT', body: { id_funcionario: idFuncionario } }),
  cambiarEstado: (id, estado, observacion) =>
    request(`/solicitudes/${id}/estado`, { method: 'PUT', body: { estado, observacion } }),
  historial: (id) => request(`/solicitudes/${id}/historial`)
};
