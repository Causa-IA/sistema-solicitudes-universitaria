import { writable } from 'svelte/store';

function rutaActual() {
  const hash = location.hash.replace(/^#/, '') || '/';
  return hash.split('?')[0] || '/';
}

export const path = writable(rutaActual());
window.addEventListener('hashchange', () => path.set(rutaActual()));

export function navegar(ruta) {
  location.hash = '#' + ruta;
}

// Busca la ruta que coincide y extrae parámetros (/solicitudes/:id)
export function coincidir(rutas, ruta) {
  for (const r of rutas) {
    const nombres = [];
    const patron = r.path.replace(/:([a-zA-Z]+)/g, (_, nombre) => {
      nombres.push(nombre);
      return '([^/]+)';
    });
    const m = ruta.match(new RegExp('^' + patron + '$'));
    if (m) {
      const params = {};
      nombres.forEach((n, i) => (params[n] = decodeURIComponent(m[i + 1])));
      return { ruta: r, params };
    }
  }
  return null;
}
