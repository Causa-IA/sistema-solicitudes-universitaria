<script>
  import { onDestroy } from 'svelte';
  import { authRepo } from '../lib/repositories/auth.js';
  import { iniciarSesion } from '../lib/stores.js';
  import { navegar } from '../lib/router.js';

  let correo = $state('');
  let password = $state('');
  let cargando = $state(false);
  let error = $state('');
  let tardando = $state(false);
  let timer;

  async function enviar(e) {
    e.preventDefault();
    error = '';
    if (!correo.trim() || !password) {
      error = 'Ingresa tu correo y contraseña.';
      return;
    }
    cargando = true;
    // El servidor gratuito de Render puede tardar en despertar
    timer = setTimeout(() => (tardando = true), 4000);
    try {
      const r = await authRepo.login(correo.trim(), password);
      iniciarSesion(r.access_token, r.usuario);
      navegar('/');
    } catch (err) {
      error = err.message;
    } finally {
      clearTimeout(timer);
      cargando = false;
      tardando = false;
    }
  }

  onDestroy(() => clearTimeout(timer));
</script>

<div class="login-wrap">
  <div class="card login-card">
    <h1>Solicitudes Universitarias</h1>
    <p class="sub">Inicia sesión para continuar</p>

    {#if error}<div class="alert error">{error}</div>{/if}
    {#if tardando}
      <div class="alert info">
        El servidor se está iniciando, puede tardar hasta un minuto la primera vez…
      </div>
    {/if}

    <form onsubmit={enviar}>
      <div class="field">
        <label for="correo">Correo institucional</label>
        <input id="correo" type="email" bind:value={correo} autocomplete="username" placeholder="usuario@universidad.edu" />
      </div>
      <div class="field">
        <label for="password">Contraseña</label>
        <input id="password" type="password" bind:value={password} autocomplete="current-password" />
      </div>
      <button class="btn" style="width:100%" type="submit" disabled={cargando}>
        {cargando ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  </div>
</div>
