import { writable } from 'svelte/store';
import { notificacionesRepo } from './repositories/notificaciones.js';

export const noLeidas = writable(0);

export async function refrescarNoLeidas() {
  try {
    const lista = await notificacionesRepo.listar();
    noLeidas.set(lista.filter((n) => !n.leida).length);
  } catch {
    /* silencioso: el contador no es crítico */
  }
}
