<script>
  let { titulo, onclose, children } = $props();

  function alPresionar(e) {
    if (e.key === 'Escape') onclose();
  }
</script>

<svelte:window onkeydown={alPresionar} />

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="overlay" onmousedown={(e) => e.target === e.currentTarget && onclose()}>
  <div class="modal" role="dialog" aria-modal="true" aria-label={titulo}>
    <h2>{titulo}</h2>
    {@render children()}
  </div>
</div>
