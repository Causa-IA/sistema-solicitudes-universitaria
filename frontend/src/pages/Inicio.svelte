<script>
  import { onMount } from 'svelte';
  import { session } from '../lib/stores.js';
  import { solicitudesRepo } from '../lib/repositories/solicitudes.js';
  import { cargarCatalogos, nombreCategoria } from '../lib/catalogos.js';
  import { ORDEN_ESTADOS, etiquetaEstado, norm } from '../lib/estados.js';
  import { fechaCorta } from '../lib/format.js';
  import Spinner from '../components/Spinner.svelte';
  import EstadoBadge from '../components/EstadoBadge.svelte';

  const usuario = $derived($session.usuario);
  let lista = $state([]);
  let categorias = $state([]);
  let cargando = $state(true);
  let error = $state('');

  const textos = {
    Estudiante: 'Registra tus solicitudes y consulta cómo avanzan.',
    Funcionario: 'Estas son las solicitudes que tienes asignadas.',
    Supervisor: 'Vista general del estado de las solicitudes.',
    Administrador: 'Administra usuarios, categorías y solicitudes.'
  };

  const conteo = $derived(
    ORDEN_ESTADOS.map((e) => ({
      codigo: e,
      total: lista.filter((s) => norm(s.estado) === e).length
    })).filter((x) => x.total > 0)
  );
  const recientes = $derived(
    [...lista].sort((a, b) => new Date(b.fecha_creacion) - new Date(a.fecha_creacion)).slice(0, 5)
  );

  onMount(async () => {
    try {
      const [l, cat] = await Promise.all([solicitudesRepo.listar(), cargarCatalogos()]);
      lista = l;
      categorias = cat.categorias;
    } catch (e) {
      error = e.message;
    } finally {
      cargando = false;
    }
  });
</script>

<div class="page-head">
  <div>
    <h1>Hola, {usuario.nombre}</h1>
    <p>{textos[usuario.rol] ?? ''}</p>
  </div>
  {#if usuario.rol === 'Estudiante'}
    <a class="btn" href="#/solicitudes/nueva">Nueva solicitud</a>
  {/if}
</div>

{#if cargando}
  <Spinner />
{:else if error}
  <div class="alert error">{error}</div>
{:else}
  <div class="grid grid-cards">
    <div class="card stat">
      <div class="num">{lista.length}</div>
      <div class="lbl">{usuario.rol === 'Estudiante' ? 'Mis solicitudes' : 'Solicitudes'}</div>
    </div>
    {#each conteo as c}
      <div class="card stat">
        <div class="num">{c.total}</div>
        <div class="lbl">{etiquetaEstado(c.codigo)}</div>
      </div>
    {/each}
  </div>

  <div class="card" style="margin-top:1rem">
    <div class="row">
      <h2 style="margin:0">Más recientes</h2>
      <span class="spacer"></span>
      <a href="#/solicitudes">Ver todas</a>
    </div>
    {#if recientes.length === 0}
      <p class="vacio">Aún no hay solicitudes.</p>
    {:else}
      <div class="table-wrap">
        <table>
          <thead><tr><th>Código</th><th>Categoría</th><th>Estado</th><th>Fecha</th></tr></thead>
          <tbody>
            {#each recientes as s}
              <tr class="clicable" onclick={() => (location.hash = `#/solicitudes/${s.id}`)}>
                <td><a href={`#/solicitudes/${s.id}`}>{s.codigo}</a></td>
                <td>{nombreCategoria(categorias, s.id_categoria)}</td>
                <td><EstadoBadge estado={s.estado} /></td>
                <td>{fechaCorta(s.fecha_creacion)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
{/if}
