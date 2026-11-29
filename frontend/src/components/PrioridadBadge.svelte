<script>
  let { prioridad } = $props();
  const texto = $derived(
    prioridad ? prioridad.charAt(0) + prioridad.slice(1).toLowerCase() : '—'
  );
</script>

<span class="badge p-{(prioridad || '').toUpperCase()}">{texto}</span>
