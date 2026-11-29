<script>
  import { onMount } from 'svelte';
  import { usuariosRepo } from '../lib/repositories/usuarios.js';
  import { ROL_IDS, nombreRol } from '../lib/config.js';
  import { toast } from '../lib/stores.js';
  import Spinner from '../components/Spinner.svelte';
  import Modal from '../components/Modal.svelte';

  let lista = $state([]);
  let cargando = $state(true);
  let error = $state('');
  let busqueda = $state('');

  let modal = $state(null); // null | 'crear' | 'editar'
  let editandoId = $state(null);
  let form = $state({ nombre: '', apellido: '', correo: '', password: '', id_rol: '', activo: true });
  let errorModal = $state('');
  let guardando = $state(false);

  const filtrados = $derived(
    lista.filter((u) => {
      const q = busqueda.trim().toLowerCase();
      return !q || `${u.nombre} ${u.apellido} ${u.correo}`.toLowerCase().includes(q);
    })
  );

  async function cargar() {
    try {
      lista = await usuariosRepo.listar();
    } catch (e) {
      error = e.message;
    } finally {
      cargando = false;
    }
  }
  onMount(cargar);

  function abrirCrear() {
    form = { nombre: '', apellido: '', correo: '', password: '', id_rol: String(ROL_IDS.Estudiante), activo: true };
    errorModal = '';
    modal = 'crear';
  }

  function abrirEditar(u) {
    editandoId = u.id;
    form = { nombre: u.nombre, apellido: u.apellido, correo: u.correo, password: '', id_rol: String(u.id_rol), activo: u.activo };
    errorModal = '';
    modal = 'editar';
  }

  async function guardar() {
    errorModal = '';
    if (!form.nombre.trim() || !form.apellido.trim() || !form.correo.trim()) {
      return (errorModal = 'Nombre, apellido y correo son obligatorios.');
    }
    if (modal === 'crear' && form.password.length < 6) {
      return (errorModal = 'La contraseña debe tener al menos 6 caracteres.');
    }
    guardando = true;
    try {
      if (modal === 'crear') {
        await usuariosRepo.crear({
          nombre: form.nombre.trim(),
          apellido: form.apellido.trim(),
          correo: form.correo.trim(),
          password: form.password,
          id_rol: Number(form.id_rol)
        });
        toast('Usuario creado');
      } else {
        await usuariosRepo.actualizar(editandoId, {
          nombre: form.nombre.trim(),
          apellido: form.apellido.trim(),
          correo: form.correo.trim(),
          id_rol: Number(form.id_rol),
          activo: form.activo
        });
        toast('Usuario actualizado');
      }
      modal = null;
      await cargar();
    } catch (e) {
      errorModal = e.message;
    } finally {
      guardando = false;
    }
  }

  async function alternarActivo(u) {
    try {
      await usuariosRepo.actualizar(u.id, { activo: !u.activo });
      toast(u.activo ? 'Usuario desactivado' : 'Usuario activado');
      await cargar();
    } catch (e) {
      toast(e.message, 'error');
    }
  }
</script>

<div class="page-head">
  <div>
    <h1>Usuarios</h1>
    <p>Gestión de usuarios y roles</p>
  </div>
  <button class="btn" onclick={abrirCrear}>Nuevo usuario</button>
</div>

{#if cargando}
  <Spinner />
{:else if error}
  <div class="alert error">{error}</div>
{:else}
  <div class="card">
    <div class="filtros"><input placeholder="Buscar por nombre o correo" bind:value={busqueda} /></div>
    {#if filtrados.length === 0}
      <p class="vacio">No hay usuarios.</p>
    {:else}
      <div class="table-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {#each filtrados as u (u.id)}
              <tr>
                <td>{u.nombre} {u.apellido}</td>
                <td>{u.correo}</td>
                <td>{nombreRol(u.id_rol)}</td>
                <td><span class="badge {u.activo ? 'b-activo' : 'b-inactivo'}">{u.activo ? 'Activo' : 'Inactivo'}</span></td>
                <td>
                  <div class="row" style="justify-content:flex-end">
                    <button class="btn secondary sm" onclick={() => abrirEditar(u)}>Editar</button>
                    <button class="btn secondary sm" onclick={() => alternarActivo(u)}>
                      {u.activo ? 'Desactivar' : 'Activar'}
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
  <Modal titulo={modal === 'crear' ? 'Nuevo usuario' : 'Editar usuario'} onclose={() => (modal = null)}>
    {#if errorModal}<div class="alert error">{errorModal}</div>{/if}
    <div class="field"><label for="un">Nombre</label><input id="un" bind:value={form.nombre} /></div>
    <div class="field"><label for="ua">Apellido</label><input id="ua" bind:value={form.apellido} /></div>
    <div class="field"><label for="uc">Correo</label><input id="uc" type="email" bind:value={form.correo} /></div>
    {#if modal === 'crear'}
      <div class="field"><label for="up">Contraseña</label><input id="up" type="password" bind:value={form.password} autocomplete="new-password" /></div>
    {/if}
    <div class="field">
      <label for="ur">Rol</label>
      <select id="ur" bind:value={form.id_rol}>
        {#each Object.entries(ROL_IDS) as [nombre, rid]}<option value={String(rid)}>{nombre}</option>{/each}
      </select>
    </div>
    {#if modal === 'editar'}
      <label class="check"><input type="checkbox" bind:checked={form.activo} /> Usuario activo</label>
    {/if}
    <div class="modal-actions">
      <button class="btn secondary" onclick={() => (modal = null)}>Cancelar</button>
      <button class="btn" onclick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
    </div>
  </Modal>
{/if}
