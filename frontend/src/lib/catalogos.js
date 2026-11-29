import { categoriasRepo } from './repositories/categorias.js';
import { usuariosRepo } from './repositories/usuarios.js';

// Carga categorías y usuarios para mostrar nombres en lugar de IDs.
// Si el rol actual no puede listar usuarios, se continúa sin ellos.
export async function cargarCatalogos() {
  const [c, u] = await Promise.allSettled([categoriasRepo.listar(), usuariosRepo.listar()]);
  return {
    categorias: c.status === 'fulfilled' ? c.value : [],
    usuarios: u.status === 'fulfilled' ? u.value : [],
    usuariosDisponibles: u.status === 'fulfilled'
  };
}

export const nombreCategoria = (cats, id) =>
  cats.find((c) => c.id === id)?.nombre ?? `Categoría #${id}`;

export function nombreUsuario(usuarios, id, vacio = '—') {
  if (id === null || id === undefined) return vacio;
  const u = usuarios.find((x) => x.id === id);
  return u ? `${u.nombre} ${u.apellido}` : `Usuario #${id}`;
}
