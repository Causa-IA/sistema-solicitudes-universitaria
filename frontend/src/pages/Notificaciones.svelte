<script>
  import { onMount } from 'svelte';
  import { notificacionesRepo } from '../lib/repositories/notificaciones.js';
  import { refrescarNoLeidas } from '../lib/notificaciones.js';
  import { navegar } from '../lib/router.js';
  import { fecha } from '../lib/format.js';
  import { toast } from '../lib/stores.js';
  import Spinner from '../components/Spinner.svelte';

  let lista = $state([]);
  let cargando = $state(true);
  let error = $state('');
  let soloNoLeidas = $state(false);

  const visibles = $derived(
    lista
      .filter((n) => !soloNoLeidas || !n.leida)
      .sort((a, b) => new Date(b.fecha_creacion) - new Date(a.fecha_creacion))
  );
  const pendientes = $derived(lista.filter((n) => !n.leida).length);

  async function cargar() {
    try {
      lista = await notificacionesRepo.listar();
      refrescarNoLeidas();
    } catch (e) {
      error = e.message;
    } finally {
      cargando = false;
    }
  }
  onMount(cargar);

  async function marcar(n, leida) {
    try {
      const actualizada = await notificacionesRepo.marcar(n.id, leida);
      lista = lista.map((x) => (x.id === n.id ? { ...x, ...actualizada } : x));
      refrescarNoLeidas();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function abrirSolicitud(n) {
    if (!n.leida) await marcar(n, true);
    navegar(`/solicitudes/${n.id_solicitud}`);
  }

  async function marcarTodas() {
    const sinLeer = lista.filter((n) => !n.leida);
    await Promise.allSettled(sinLeer.map((n) => notificacionesRepo.marcar(n.id, true)));
    await cargar();
  }
</script>

<div class="page-head">
  <div>
    <h1>Notificaciones</h1>
    <p>{pendientes} sin leer</p>
  </div>
  {#if pendientes > 0}
    <button class="btn secondary" onclick={marcarTodas}>Marcar todas como leídas</button>
  {/if}
</div>

{#if cargando}
  <Spinner />
{:else if error}
  <div class="alert error">{error}</div>
{:else}
  <div class="card">
    <label class="check" style="margin-bottom:1rem">
      <input type="checkbox" bind:checked={soloNoLeidas} /> Mostrar solo no leídas
    </label>
    {#if visibles.length === 0}
      <p class="vacio">No tienes notificaciones.</p>
    {:else}
      <ul style="list-style:none;margin:0;padding:0">
        {#each visibles as n (n.id)}
          <li class="row" style="padding:0.8rem 0;border-bottom:1px solid var(--border);align-items:flex-start">
            <span
              style="width:10px;height:10px;border-radius:50%;margin-top:0.45rem;flex:none;background:{n.leida ? 'var(--border)' : 'var(--primary)'}"
              aria-label={n.leida ? 'Leída' : 'No leída'}
            ></span>
            <div style="flex:1;min-width:200px">
              <div style="font-weight:{n.leida ? 400 : 700}">{n.mensaje}</div>
              <div class="muted small">{fecha(n.fecha_creacion)}</div>
            </div>
            <div class="row">
              {#if n.id_solicitud}
                <button class="btn secondary sm" onclick={() => abrirSolicitud(n)}>Ver solicitud</button>
              {/if}
              <button class="btn secondary sm" onclick={() => marcar(n, !n.leida)}>
                {n.leida ? 'Marcar no leída' : 'Marcar leída'}
              </button>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
{/if}
