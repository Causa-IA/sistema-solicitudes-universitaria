<script>
  import { onMount } from 'svelte';
  import { solicitudesRepo } from '../lib/repositories/solicitudes.js';
  import { categoriasRepo } from '../lib/repositories/categorias.js';
  import { PRIORIDADES } from '../lib/config.js';
  import { navegar } from '../lib/router.js';
  import { toast } from '../lib/stores.js';
  import Spinner from '../components/Spinner.svelte';

  let categorias = $state([]);
  let cargando = $state(true);
  let enviando = $state(false);
  let error = $state('');

  let idCategoria = $state('');
  let prioridad = $state('MEDIA');
  let descripcion = $state('');

  onMount(async () => {
    try {
      categorias = (await categoriasRepo.listar()).filter((c) => c.activo);
    } catch (e) {
      error = e.message;
    } finally {
      cargando = false;
    }
  });

  async function enviar(e) {
    e.preventDefault();
    error = '';
    if (!idCategoria) return (error = 'Selecciona una categoría.');
    if (descripcion.trim().length < 10) return (error = 'Describe tu solicitud con al menos 10 caracteres.');

    enviando = true;
    try {
      const s = await solicitudesRepo.crear({
        id_categoria: Number(idCategoria),
        descripcion: descripcion.trim(),
        prioridad
      });
      toast(`Solicitud ${s.codigo} registrada`);
      navegar(`/solicitudes/${s.id}`);
    } catch (err) {
      error = err.message;
    } finally {
      enviando = false;
    }
  }
</script>

<div class="page-head">
  <div>
    <h1>Nueva solicitud</h1>
    <p>Describe tu requerimiento y se asignará a un funcionario.</p>
  </div>
</div>

{#if cargando}
  <Spinner />
{:else}
  <div class="card" style="max-width:640px">
    {#if error}<div class="alert error">{error}</div>{/if}
    <form onsubmit={enviar}>
      <div class="field">
        <label for="categoria">Categoría</label>
        <select id="categoria" bind:value={idCategoria}>
          <option value="">Selecciona una categoría…</option>
          {#each categorias as c}<option value={String(c.id)}>{c.nombre}</option>{/each}
        </select>
        {#if idCategoria}
          <small class="muted">{categorias.find((c) => String(c.id) === idCategoria)?.descripcion ?? ''}</small>
        {/if}
      </div>
      <div class="field">
        <label for="prioridad">Prioridad</label>
        <select id="prioridad" bind:value={prioridad}>
          {#each PRIORIDADES as p}<option value={p}>{p.charAt(0) + p.slice(1).toLowerCase()}</option>{/each}
        </select>
      </div>
      <div class="field">
        <label for="descripcion">Descripción</label>
        <textarea id="descripcion" bind:value={descripcion} rows="6" placeholder="Explica qué necesitas con el mayor detalle posible"></textarea>
      </div>
      <div class="row">
        <button class="btn" type="submit" disabled={enviando}>{enviando ? 'Enviando…' : 'Registrar solicitud'}</button>
        <a class="btn secondary" href="#/solicitudes">Cancelar</a>
      </div>
    </form>
  </div>
{/if}
