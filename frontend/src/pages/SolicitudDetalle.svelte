<script>
  import { onMount } from 'svelte';
  import { session, toast } from '../lib/stores.js';
  import { solicitudesRepo } from '../lib/repositories/solicitudes.js';
  import { cargarCatalogos, nombreCategoria, nombreUsuario } from '../lib/catalogos.js';
  import { obtenerEstado, norm } from '../lib/estados.js';
  import { ROL_IDS, PRIORIDADES } from '../lib/config.js';
  import { fecha } from '../lib/format.js';
  import Spinner from '../components/Spinner.svelte';
  import EstadoBadge from '../components/EstadoBadge.svelte';
  import PrioridadBadge from '../components/PrioridadBadge.svelte';
  import Modal from '../components/Modal.svelte';

  let { id } = $props();

  const usuario = $derived($session.usuario);
  const rol = $derived(usuario.rol);
  const esGestor = $derived(rol === 'Administrador' || rol === 'Supervisor');

  let sol = $state(null);
  let historial = $state([]);
  let categorias = $state([]);
  let usuarios = $state([]);
  let usuariosDisponibles = $state(false);
  let cargando = $state(true);
  let error = $state('');
  let enviando = $state(false);

  // Cambio de estado
  let transicion = $state(null);
  let observacion = $state('');
  let errorModal = $state('');

  // Asignación
  let idFuncionario = $state('');

  // Edición
  let editando = $state(false);
  let edit = $state({ descripcion: '', prioridad: 'MEDIA', id_categoria: '' });

  const estado = $derived(sol ? obtenerEstado(sol.estado) : null);
  const transiciones = $derived(estado ? estado.transicionesPara(rol) : []);

  const funcionarios = $derived(
    usuarios.filter((u) => u.activo && u.id_rol === ROL_IDS.Funcionario)
  );
  // Si los IDs de rol configurados no coinciden, se ofrecen todos los usuarios activos
  const candidatos = $derived(funcionarios.length ? funcionarios : usuarios.filter((u) => u.activo));

  const puedeAsignar = $derived(esGestor && estado && !estado.esFinal);
  const puedeEditar = $derived(
    sol &&
      norm(sol.estado) === 'REGISTRADA' &&
      (rol === 'Administrador' || (rol === 'Estudiante' && sol.id_usuario === usuario.id))
  );

  // El esquema del historial no está tipado en la API: se leen varios nombres posibles
  function normalizarHistorial(respuesta) {
    const filas = Array.isArray(respuesta)
      ? respuesta
      : respuesta?.historial ?? respuesta?.items ?? [];
    return filas
      .map((h) => ({
        fecha: h.fecha_cambio ?? h.fecha ?? h.fecha_creacion ?? h.created_at ?? null,
        anterior: h.estado_anterior ?? h.estado_origen ?? null,
        nuevo: h.estado_nuevo ?? h.estado ?? h.estado_destino ?? null,
        observacion: h.observacion ?? h.observaciones ?? h.motivo ?? h.comentario ?? null,
        usuarioId: h.id_usuario ?? h.id_responsable ?? h.usuario_id ?? null,
        usuarioNombre: h.usuario_nombre ?? h.usuario ?? h.responsable ?? null
      }))
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  }

  async function cargar(silencioso = false) {
    if (!silencioso) cargando = true;
    error = '';
    try {
      const [s, h, cat] = await Promise.all([
        solicitudesRepo.obtener(id),
        solicitudesRepo.historial(id).catch(() => []),
        cargarCatalogos()
      ]);
      sol = s;
      console.debug('historial (respuesta cruda)', h);
      historial = normalizarHistorial(h);
      categorias = cat.categorias;
      usuarios = cat.usuarios;
      usuariosDisponibles = cat.usuariosDisponibles;
    } catch (e) {
      error = e.message;
    } finally {
      cargando = false;
    }
  }

  onMount(() => cargar());

  function abrirTransicion(t) {
    transicion = t;
    observacion = '';
    errorModal = '';
  }

  async function aplicarTransicion() {
    if (transicion.requiereObservacion && !observacion.trim()) {
      errorModal = 'Esta acción requiere una observación.';
      return;
    }
    enviando = true;
    try {
      await solicitudesRepo.cambiarEstado(id, transicion.a, observacion.trim() || null);
      toast('Estado actualizado');
      transicion = null;
      await cargar(true);
    } catch (e) {
      errorModal = e.message;
    } finally {
      enviando = false;
    }
  }

  async function asignar() {
    if (!idFuncionario) return;
    enviando = true;
    try {
      await solicitudesRepo.asignar(id, Number(idFuncionario));
      toast('Funcionario asignado');
      idFuncionario = '';
      await cargar(true);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      enviando = false;
    }
  }

  function abrirEdicion() {
    edit = {
      descripcion: sol.descripcion,
      prioridad: sol.prioridad,
      id_categoria: String(sol.id_categoria)
    };
    errorModal = '';
    editando = true;
  }

  async function guardarEdicion() {
    if (edit.descripcion.trim().length < 10) {
      errorModal = 'La descripción debe tener al menos 10 caracteres.';
      return;
    }
    enviando = true;
    try {
      await solicitudesRepo.actualizar(id, {
        descripcion: edit.descripcion.trim(),
        prioridad: edit.prioridad,
        id_categoria: Number(edit.id_categoria)
      });
      toast('Solicitud actualizada');
      editando = false;
      await cargar(true);
    } catch (e) {
      errorModal = e.message;
    } finally {
      enviando = false;
    }
  }
</script>

<p><a href="#/solicitudes">← Volver al listado</a></p>

{#if cargando}
  <Spinner />
{:else if error}
  <div class="alert error">{error}</div>
{:else if sol}
  <div class="page-head">
    <div>
      <h1>{sol.codigo}</h1>
      <div class="row"><EstadoBadge estado={sol.estado} /><PrioridadBadge prioridad={sol.prioridad} /></div>
    </div>
    {#if puedeEditar}
      <button class="btn secondary" onclick={abrirEdicion}>Editar solicitud</button>
    {/if}
  </div>

  <div class="detalle-grid">
    <div>
      <div class="card">
        <h2>Información</h2>
        <dl class="datos">
          <dt>Categoría</dt><dd>{nombreCategoria(categorias, sol.id_categoria)}</dd>
          <dt>Solicitante</dt><dd>{nombreUsuario(usuarios, sol.id_usuario)}</dd>
          <dt>Responsable</dt><dd>{nombreUsuario(usuarios, sol.id_funcionario, 'Sin asignar')}</dd>
          <dt>Fecha de registro</dt><dd>{fecha(sol.fecha_creacion)}</dd>
          <dt>Descripción</dt><dd style="white-space:pre-wrap">{sol.descripcion}</dd>
        </dl>
      </div>

      <div class="card">
        <h2>Historial de movimientos</h2>
        {#if historial.length === 0}
          <p class="muted small">Aún no hay movimientos registrados.</p>
        {:else}
          <ul class="timeline">
            {#each historial as h}
              <li>
                <div>
                  {#if h.anterior && h.nuevo}
                    <EstadoBadge estado={h.anterior} /> → <EstadoBadge estado={h.nuevo} />
                  {:else if h.nuevo}
                    <EstadoBadge estado={h.nuevo} />
                  {:else}
                    <strong>Movimiento</strong>
                  {/if}
                </div>
                <div class="muted small">
                  {fecha(h.fecha)}
                  {#if h.usuarioNombre && typeof h.usuarioNombre === 'string'}
                    · {h.usuarioNombre}
                  {:else if h.usuarioId}
                    · {nombreUsuario(usuarios, h.usuarioId)}
                  {/if}
                </div>
                {#if h.observacion}<p class="obs">{h.observacion}</p>{/if}
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </div>

    <div>
      {#if puedeAsignar}
        <div class="card">
          <h2>{sol.id_funcionario ? 'Reasignar responsable' : 'Asignar responsable'}</h2>
          {#if usuariosDisponibles}
            <div class="field">
              <label for="func">Funcionario</label>
              <select id="func" bind:value={idFuncionario}>
                <option value="">Selecciona…</option>
                {#each candidatos as u}
                  <option value={String(u.id)}>{u.nombre} {u.apellido}</option>
                {/each}
              </select>
            </div>
          {:else}
            <div class="field">
              <label for="func">ID del funcionario</label>
              <input id="func" type="number" min="1" bind:value={idFuncionario} />
            </div>
          {/if}
          <button class="btn" style="width:100%" onclick={asignar} disabled={!idFuncionario || enviando}>
            {sol.id_funcionario ? 'Reasignar' : 'Asignar'}
          </button>
        </div>
      {/if}

      {#if transiciones.length}
        <div class="card">
          <h2>Acciones</h2>
          <div class="grid">
            {#each transiciones as t}
              <button
                class="btn {t.a === 'REABIERTA' ? 'danger' : ''}"
                onclick={() => abrirTransicion(t)}
              >
                {t.etiquetaBoton}
              </button>
            {/each}
          </div>
        </div>
      {:else if estado.codigo === 'REGISTRADA' && !esGestor}
        <div class="card"><p class="muted small">Tu solicitud está registrada y pendiente de asignación.</p></div>
      {:else if estado.esFinal && !esGestor}
        <div class="card"><p class="muted small">Esta solicitud está cerrada. Solo un administrador o supervisor puede reabrirla.</p></div>
      {/if}
    </div>
  </div>

  {#if transicion}
    <Modal titulo={transicion.etiquetaBoton} onclose={() => (transicion = null)}>
      {#if errorModal}<div class="alert error">{errorModal}</div>{/if}
      <p class="muted">
        La solicitud pasará a <strong>{obtenerEstado(transicion.a).etiqueta}</strong>.
      </p>
      <div class="field">
        <label for="obs">
          {transicion.a === 'RESUELTA' ? 'Solución aplicada' : 'Observación'}
          {transicion.requiereObservacion ? '(obligatoria)' : '(opcional)'}
        </label>
        <textarea id="obs" bind:value={observacion} rows="4"></textarea>
      </div>
      <div class="modal-actions">
        <button class="btn secondary" onclick={() => (transicion = null)}>Cancelar</button>
        <button class="btn" onclick={aplicarTransicion} disabled={enviando}>
          {enviando ? 'Guardando…' : 'Confirmar'}
        </button>
      </div>
    </Modal>
  {/if}

  {#if editando}
    <Modal titulo="Editar solicitud" onclose={() => (editando = false)}>
      {#if errorModal}<div class="alert error">{errorModal}</div>{/if}
      <div class="field">
        <label for="ecat">Categoría</label>
        <select id="ecat" bind:value={edit.id_categoria}>
          {#each categorias.filter((c) => c.activo || String(c.id) === edit.id_categoria) as c}
            <option value={String(c.id)}>{c.nombre}</option>
          {/each}
        </select>
      </div>
      <div class="field">
        <label for="epri">Prioridad</label>
        <select id="epri" bind:value={edit.prioridad}>
          {#each PRIORIDADES as p}<option value={p}>{p.charAt(0) + p.slice(1).toLowerCase()}</option>{/each}
        </select>
      </div>
      <div class="field">
        <label for="edes">Descripción</label>
        <textarea id="edes" bind:value={edit.descripcion} rows="5"></textarea>
      </div>
      <div class="modal-actions">
        <button class="btn secondary" onclick={() => (editando = false)}>Cancelar</button>
        <button class="btn" onclick={guardarEdicion} disabled={enviando}>Guardar</button>
      </div>
    </Modal>
  {/if}
{/if}
