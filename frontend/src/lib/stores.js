import { writable } from 'svelte/store';

const CLAVE = 'sgsu_sesion';

function cargarSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    return null;
  }
}

// { token, usuario: { id, nombre, apellido, correo, rol } } | null
export const session = writable(cargarSesion());

session.subscribe((valor) => {
  try {
    if (valor) localStorage.setItem(CLAVE, JSON.stringify(valor));
    else localStorage.removeItem(CLAVE);
  } catch {
    /* almacenamiento no disponible */
  }
});

export function iniciarSesion(token, usuario) {
  session.set({ token, usuario });
}

export function cerrarSesion() {
  session.set(null);
  location.hash = '#/login';
}

// Mensajes emergentes
export const toasts = writable([]);

export function toast(mensaje, tipo = 'ok') {
  const id = Date.now() + Math.random();
  toasts.update((t) => [...t, { id, mensaje, tipo }]);
  setTimeout(() => toasts.update((t) => t.filter((x) => x.id !== id)), 4500);
}
