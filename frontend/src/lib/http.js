import { get } from 'svelte/store';
import { API_URL } from './config.js';
import { session, cerrarSesion } from './stores.js';

export class ApiError extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

function mensajeDeError(data, status) {
  if (data && data.detail) {
    if (typeof data.detail === 'string') return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail
        .map((d) => `${(d.loc || []).slice(1).join('.') || 'campo'}: ${d.msg}`)
        .join('; ');
    }
  }
  return `Error ${status}`;
}

// Cliente HTTP único: agrega el token JWT y normaliza los errores.
export async function request(ruta, { method = 'GET', body, form, auth = true } = {}) {
  const headers = {};
  const sesion = get(session);
  if (auth && sesion?.token) headers.Authorization = `Bearer ${sesion.token}`;

  let payload;
  if (form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    payload = new URLSearchParams(form).toString();
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(API_URL + ruta, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. Verifica tu conexión o intenta de nuevo en unos segundos.');
  }

  const texto = await res.text();
  let data = null;
  if (texto) {
    try {
      data = JSON.parse(texto);
    } catch {
      data = texto;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && auth) cerrarSesion();
    throw new ApiError(res.status, mensajeDeError(data, res.status));
  }
  return data;
}
