<script>
  import { onMount } from 'svelte';
  import { categoriasRepo } from '../lib/repositories/categorias.js';
  import { toast } from '../lib/stores.js';
  import Spinner from '../components/Spinner.svelte';
  import Modal from '../components/Modal.svelte';

  let lista = $state([]);
  let cargando = $state(true);
  let error = $state('');

  let modal = $state(null);
  let editandoId = $state(null);
  let form = $state({ nombre: '', descripcion: '', activo: true });
  let errorModal = $state('');
  let guardando = $state(false);

  async function cargar() {
    try {
      lista = await categoriasRepo.listar();
    } catch (e) {
      error = e.message;
    } finally {
      cargando = false;
    }
  }
  onMount(cargar);

  function abrirCrear() {
    form = { nombre: '', descripcion: '', activo: true };
    errorModal = '';
    modal = 'crear';
  }

  function abrirEditar(c) {
    editandoId = c.id;
    form = { nombre: c.nombre, descripcion: c.descripcion ?? '', activo: c.activo };
    errorModal = '';
    modal = 'editar';
  }

  async function guardar() {
    errorModal = '';
    if (!form.nombre.trim()) return (errorModal = 'El nombre es obligatorio.');
    guardando = true;
    try {
      const descripcion = form.descripcion.trim() || null;
      if (modal === 'crear') {
        await categoriasRepo.crear({ nombre: form.nombre.trim(), descripcion });
        toast('Categoría creada');
      } else {
        await categoriasRepo.actualizar(editandoId, {
          nombre: form.nombre.trim(),
          descripcion,
          activo: form.activo
        });
        toast('Categoría actualizada');
      }
      modal = null;
      await cargar();
    } catch (e) {
      errorModal = e.message;
    } finally {
      guardando = false;
    }
  }

  async function alternarActivo(c) {
    try {
      await categoriasRepo.actualizar(c.id, { activo: !c.activo });
      toast(c.activo ? 'Categoría desactivada' : 'Categoría activada');
      await cargar();
    } catch (e) {
      toast(e.message, 'error');
    }
  }
</script>

<div class="page-head">
  <div>
    <h1>Categorías</h1>
    <p>Tipos de servicios y solicitudes</p>
  </div>
  <button class="btn" onclick={abrirCrear}>Nueva categoría</button>
</div>

{#if cargando}
  <Spinner />
{:else if error}
  <div class="alert error">{error}</div>
{:else}
  <div class="card">
    {#if lista.length === 0}
      <p class="vacio">Aún no hay categorías.</p>
    {:else}
      <div class="table-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Descripción</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {#each lista as c (c.id)}
              <tr>
                <td><strong>{c.nombre}</strong></td>
                <td>{c.descripcion ?? '—'}</td>
                <td><span class="badge {c.activo ? 'b-activo' : 'b-inactivo'}">{c.activo ? 'Activa' : 'Inactiva'}</span></td>
                <td>
                  <div class="row" style="justify-content:flex-end">
                    <button class="btn secondary sm" onclick={() => abrirEditar(c)}>Editar</button>
                    <button class="btn secondary sm" onclick={() => alternarActivo(c)}>
                      {c.activo ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
{/if}

{#if modal}
  <Modal titulo={modal === 'crear' ? 'Nueva categoría' : 'Editar categoría'} onclose={() => (modal = null)}>
    {#if errorModal}<div class="alert error">{errorModal}</div>{/if}
    <div class="field"><label for="cn">Nombre</label><input id="cn" bind:value={form.nombre} /></div>
    <div class="field"><label for="cd">Descripción</label><textarea id="cd" bind:value={form.descripcion} rows="3"></textarea></div>
    {#if modal === 'editar'}
      <label class="check"><input type="checkbox" bind:checked={form.activo} /> Categoría activa</label>
    {/if}
    <div class="modal-actions">
      <button class="btn secondary" onclick={() => (modal = null)}>Cancelar</button>
      <button class="btn" onclick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
    </div>
  </Modal>
{/if}
