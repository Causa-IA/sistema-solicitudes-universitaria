<script>
  import { norm, etiquetaEstado } from '../lib/estados.js';
  let { estado } = $props();
</script>

<span class="badge e-{norm(estado)}">{etiquetaEstado(estado)}</span>
