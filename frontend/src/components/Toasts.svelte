<script>
  import { toasts } from '../lib/stores.js';
</script>

<div class="toasts" aria-live="polite">
  {#each $toasts as t (t.id)}
    <div class="toast {t.tipo}">{t.mensaje}</div>
  {/each}
</div>
