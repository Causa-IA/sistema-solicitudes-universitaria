<script>
  let { items = [] } = $props();
  const max = $derived(Math.max(1, ...items.map((i) => i.valor)));
</script>

{#if items.length === 0}
  <p class="muted small">Sin datos para mostrar.</p>
{:else}
  <ul class="bars">
    {#each items as it}
      <li>
        <span class="b-label" title={it.etiqueta}>{it.etiqueta}</span>
        <div class="b-track"><div class="b-fill" style="width:{(it.valor / max) * 100}%"></div></div>
        <span class="b-val">{it.valor}</span>
      </li>
    {/each}
  </ul>
{/if}
