<script>
  import { session } from './lib/stores.js';
  import { path, coincidir, navegar } from './lib/router.js';
  import { ROLES } from './lib/config.js';
  import Layout from './components/Layout.svelte';
  import Toasts from './components/Toasts.svelte';
  import Login from './pages/Login.svelte';
  import Inicio from './pages/Inicio.svelte';
  import Solicitudes from './pages/Solicitudes.svelte';
  import SolicitudNueva from './pages/SolicitudNueva.svelte';
  import SolicitudDetalle from './pages/SolicitudDetalle.svelte';
  import Usuarios from './pages/Usuarios.svelte';
  import Categorias from './pages/Categorias.svelte';
  import Reportes from './pages/Reportes.svelte';
  import Notificaciones from './pages/Notificaciones.svelte';

  const { ADMIN, ESTUDIANTE, SUPERVISOR } = ROLES;

  // Control de acceso por rol (RBAC en el cliente; el backend valida de nuevo)
  // "nueva" debe ir antes de ":id"
  const rutas = [
    { path: '/login', component: Login, publica: true },
    { path: '/', component: Inicio },
    { path: '/solicitudes', component: Solicitudes },
    { path: '/solicitudes/nueva', component: SolicitudNueva, roles: [ESTUDIANTE] },
    { path: '/solicitudes/:id', component: SolicitudDetalle },
    { path: '/usuarios', component: Usuarios, roles: [ADMIN] },
    { path: '/categorias', component: Categorias, roles: [ADMIN] },
    { path: '/reportes', component: Reportes, roles: [ADMIN, SUPERVISOR] },
    { path: '/notificaciones', component: Notificaciones }
  ];

  const match = $derived(coincidir(rutas, $path));
  const rol = $derived($session?.usuario?.rol);
  const permitido = $derived(!match?.ruta.roles || match.ruta.roles.includes(rol));

  $effect(() => {
    if (!$session && !match?.ruta.publica) navegar('/login');
    else if ($session && $path === '/login') navegar('/');
  });
</script>

{#if !$session}
  {#if match?.ruta.publica}
    <Login />
  {/if}
{:else if !match}
  <Layout>
    <div class="card vacio">
      <h1>Página no encontrada</h1>
      <a href="#/">Volver al inicio</a>
    </div>
  </Layout>
{:else if match.ruta.publica}
  <!-- redirección en curso -->
{:else}
  {@const Pagina = match.ruta.component}
  <Layout>
    {#if permitido}
      {#key $path}
        <Pagina {...match.params} />
      {/key}
    {:else}
      <div class="card vacio">
        <h1>Acceso restringido</h1>
        <p>Tu rol ({rol}) no tiene permiso para ver esta sección.</p>
        <a href="#/">Volver al inicio</a>
      </div>
    {/if}
  </Layout>
{/if}

<Toasts />
