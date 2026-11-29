<script>
  import { onMount, onDestroy } from 'svelte';
  import { session, cerrarSesion } from '../lib/stores.js';
  import { path } from '../lib/router.js';
  import { noLeidas, refrescarNoLeidas } from '../lib/notificaciones.js';

  let { children } = $props();

  const MENU = {
    Estudiante: [
      ['/', 'Inicio'],
      ['/solicitudes', 'Mis solicitudes'],
      ['/solicitudes/nueva', 'Nueva solicitud']
    ],
    Funcionario: [
      ['/', 'Inicio'],
      ['/solicitudes', 'Solicitudes asignadas']
    ],
    Supervisor: [
      ['/', 'Inicio'],
      ['/solicitudes', 'Solicitudes'],
      ['/reportes', 'Reportes']
    ],
    Administrador: [
      ['/', 'Inicio'],
      ['/solicitudes', 'Solicitudes'],
      ['/usuarios', 'Usuarios'],
      ['/categorias', 'Categorías'],
      ['/reportes', 'Reportes']
    ]
  };

  const usuario = $derived($session?.usuario);
  const menu = $derived(MENU[usuario?.rol] ?? [['/', 'Inicio']]);

  function activo(ruta) {
    if (ruta === '/') return $path === '/';
    if ($path === ruta) return true;
    if (ruta === '/solicitudes') {
      return $path.startsWith('/solicitudes/') && $path !== '/solicitudes/nueva';
    }
    return false;
  }

  let timer;
  onMount(() => {
    refrescarNoLeidas();
    timer = setInterval(refrescarNoLeidas, 30000);
  });
  onDestroy(() => clearInterval(timer));
</script>

<div class="shell">
  <aside class="sidebar">
    <div class="brand">
      Solicitudes Universitarias
      <small>Gestión y seguimiento</small>
    </div>
    <nav class="nav">
      {#each menu as [ruta, texto]}
        <a href={'#' + ruta} class:activo={activo(ruta)}>{texto}</a>
      {/each}
    </nav>
  </aside>

  <div class="main">
    <header class="topbar">
      <a class="bell" href="#/notificaciones" title="Notificaciones">
        Notificaciones
        {#if $noLeidas > 0}<span class="count">{$noLeidas}</span>{/if}
      </a>
      <div class="user-chip">
        <strong>{usuario?.nombre} {usuario?.apellido}</strong><br />
        <small>{usuario?.rol}</small>
      </div>
      <button class="btn secondary sm" onclick={cerrarSesion}>Cerrar sesión</button>
    </header>
    <main class="content">
      {@render children()}
    </main>
  </div>
</div>
