import { request } from '../http.js';

export const reportesRepo = {
  solicitudes: () => request('/reportes/solicitudes')
};
