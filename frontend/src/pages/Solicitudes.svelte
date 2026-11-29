<script>
  import { onMount } from 'svelte';
  import { session } from '../lib/stores.js';
  import { solicitudesRepo } from '../lib/repositories/solicitudes.js';
  import { cargarCatalogos, nombreCategoria, nombreUsuario } from '../lib/catalogos.js';
  import { ORDEN_ESTADOS, etiquetaEstado, norm } from '../lib/estados.js';
  import { PRIORIDADES } from '../lib/config.js';
  import { fechaCorta, recortar } from '../lib/format.js';
  import Spinner from '../components/Spinner.svelte';
  import EstadoBadge from '../components/EstadoBadge.svelte';
  import PrioridadBadge from '../components/PrioridadBadge.svelte';

  const rol = $derived($session.usuario.rol);
  const titulos = {
    Estudiante: 'Mis solicitudes',
    Funcionario: 'Solicitudes asignadas',
    Supervisor: 'Todas las solicitudes',
    Administrador: 'Todas las solicitudes'
  };

  let lista = $state([]);
  let categorias = $state([]);
  let usuarios = $state([]);
  let cargando = $state(true);
  let error = $state('');

  let busqueda = $state('');
  let fEstado = $state('');
  let fPrioridad = $state('');
  let fCategoria = $state('');

  const filtradas = $derived(
    lista
      .filter((s) => !fEstado || norm(s.estado) === fEstado)
      .filter((s) => !fPrioridad || s.prioridad === fPrioridad)
      .filter((s) => !fCategoria || String(s.id_categoria) === fCategoria)
      .filter((s) => {
        const q = busqueda.trim().toLowerCase();
        return !q || s.codigo.toLowerCase().includes(q) || s.descripcion.toLowerCase().includes(q);
      })
      .sort((a, b) => new Date(b.fecha_creacion) - new Date(a.fecha_creacion))
  );

  onMount(async () => {
    try {
      const [l, cat] = await Promise.all([solicitudesRepo.listar(), cargarCatalogos()]);
      lista = l;
      categorias = cat.categorias;
      usuarios = cat.usuarios;
    } catch (e) {
      error = e.message;
    } finally {
      cargando = false;
    }
  });
</script>

<div class="page-head">
  <div>
    <h1>{titulos[rol]}</h1>
    <p>{lista.length} en total</p>
  </div>
  {#if rol === 'Estudiante'}
    <a class="btn" href="#/solicitudes/nueva">Nueva solicitud</a>
  {/if}
</div>

{#if cargando}
  <Spinner />
{:else if error}
  <div class="alert error">{error}</div>
{:else}
  <div class="card">
    <div class="filtros">
      <input placeholder="Buscar por código o descripción" bind:value={busqueda} />
      <select bind:value={fEstado} aria-label="Estado">
        <option value="">Todos los estados</option>
        {#each ORDEN_ESTADOS as e}<option value={e}>{etiquetaEstado(e)}</option>{/each}
      </select>
      <select bind:value={fPrioridad} aria-label="Prioridad">
        <option value="">Todas las prioridades</option>
        {#each PRIORIDADES as p}<option value={p}>{p.charAt(0) + p.slice(1).toLowerCase()}</option>{/each}
      </select>
      <select bind:value={fCategoria} aria-label="Categoría">
        <option value="">Todas las categorías</option>
        {#each categorias as c}<option value={String(c.id)}>{c.nombre}</option>{/each}
      </select>
    </div>

    {#if filtradas.length === 0}
      <p class="vacio">No hay solicitudes que coincidan.</p>
    {:else}
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              {#if rol !== 'Estudiante'}<th>Solicitante</th>{/if}
              <th>Categoría</th>
              <th>Descripción</th>
              <th>Prioridad</th>
              <th>Estado</th>
              {#if rol !== 'Funcionario'}<th>Responsable</th>{/if}
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {#each filtradas as s (s.id)}
              <tr class="clicable" onclick={() => (location.hash = `#/solicitudes/${s.id}`)}>
                <td><a href={`#/solicitudes/${s.id}`}><strong>{s.codigo}</strong></a></td>
                {#if rol !== 'Estudiante'}<td>{nombreUsuario(usuarios, s.id_usuario)}</td>{/if}
                <td>{nombreCategoria(categorias, s.id_categoria)}</td>
                <td>{recortar(s.descripcion)}</td>
                <td><PrioridadBadge prioridad={s.prioridad} /></td>
                <td><EstadoBadge estado={s.estado} /></td>
                {#if rol !== 'Funcionario'}
                  <td>{nombreUsuario(usuarios, s.id_funcionario, 'Sin asignar')}</td>
                {/if}
                <td>{fechaCorta(s.fecha_creacion)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
{/if}
