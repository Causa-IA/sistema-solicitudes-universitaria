export function fecha(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return String(iso);
  return d.toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}

export function fechaCorta(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return isNaN(d) ? String(iso) : d.toLocaleDateString('es-CO', { dateStyle: 'medium' });
}

export const nombreCompleto = (u) => (u ? `${u.nombre} ${u.apellido}` : '');

export function recortar(texto, max = 70) {
  if (!texto) return '';
  return texto.length > max ? texto.slice(0, max).trimEnd() + '…' : texto;
}
