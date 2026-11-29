<script>
  import { onMount } from 'svelte';
  import { reportesRepo } from '../lib/repositories/reportes.js';
  import { solicitudesRepo } from '../lib/repositories/solicitudes.js';
  import { cargarCatalogos, nombreCategoria, nombreUsuario } from '../lib/catalogos.js';
  import { ORDEN_ESTADOS, etiquetaEstado, norm } from '../lib/estados.js';
  import Spinner from '../components/Spinner.svelte';
  import BarList from '../components/BarList.svelte';

  let cargando = $state(true);
  let error = $state('');
  let resumen = $state(null);
  let errorResumen = $state('');
  let solicitudes = $state([]);
  let categorias = $state([]);
  let usuarios = $state([]);

  let desde = $state('');
  let hasta = $state('');

  const titulo = (clave) => {
    const t = clave.replace(/_/g, ' ');
    return t.charAt(0).toUpperCase() + t.slice(1);
  };

  // /reportes/solicitudes no declara su esquema: se interpreta de forma flexible
  function aSecciones(data) {
    if (!data || typeof data !== 'object') return [];
    const secciones = [];
    const sueltos = [];
    for (const [clave, v] of Object.entries(data)) {
      if (typeof v === 'number') {
        sueltos.push({ etiqueta: titulo(clave), valor: v });
      } else if (Array.isArray(v)) {
        secciones.push({
          titulo: titulo(clave),
          items: v.map((x) => {
            if (x && typeof x === 'object') {
              const numero = x.total ?? x.cantidad ?? x.count ?? Object.values(x).find((n) => typeof n === 'number') ?? 0;
              const texto = x.nombre ?? x.estado ?? x.prioridad ?? x.categoria ?? Object.values(x).find((n) => typeof n === 'string') ?? '—';
              return { etiqueta: String(texto), valor: numero };
            }
            return { etiqueta: String(x), valor: 0 };
          })
        });
      } else if (v && typeof v === 'object') {
        secciones.push({
          titulo: titulo(clave),
          items: Object.entries(v).map(([k, n]) => ({
            etiqueta: titulo(k),
            valor: typeof n === 'number' ? n : (n?.total ?? n?.cantidad ?? 0)
          }))
        });
      }
    }
    if (sueltos.length) secciones.unshift({ titulo: 'Totales', items: sueltos });
    return secciones;
  }

  const seccionesResumen = $derived(aSecciones(resumen));

  // Análisis filtrable por periodo, calculado con las solicitudes que el rol puede consultar
  const filtradas = $derived(
    solicitudes.filter((s) => {
      const f = new Date(s.fecha_creacion);
      if (desde && f < new Date(desde + 'T00:00:00')) return false;
      if (hasta && f > new Date(hasta + 'T23:59:59')) return false;
      return true;
    })
  );

  function agrupar(lista, clave) {
    const mapa = new Map();
    for (const s of lista) {
      const k = clave(s);
      mapa.set(k, (mapa.get(k) || 0) + 1);
    }
    return [...mapa].map(([etiqueta, valor]) => ({ etiqueta, valor })).sort((a, b) => b.valor - a.valor);
  }

  const porEstado = $derived(
    ORDEN_ESTADOS.map((e) => ({
      etiqueta: etiquetaEstado(e),
      valor: filtradas.filter((s) => norm(s.estado) === e).length
    })).filter((x) => x.valor > 0)
  );
  const porPrioridad = $derived(agrupar(filtradas, (s) => s.prioridad.charAt(0) + s.prioridad.slice(1).toLowerCase()));
  const porCategoria = $derived(agrupar(filtradas, (s) => nombreCategoria(categorias, s.id_categoria)));
  const porResponsable = $derived(agrupar(filtradas, (s) => nombreUsuario(usuarios, s.id_funcionario, 'Sin asignar')));

  const cerradas = $derived(filtradas.filter((s) => ['RESUELTA', 'CERRADA'].includes(norm(s.estado))).length);
  const sinAsignar = $derived(filtradas.filter((s) => s.id_funcionario === null).length);
  const porcentaje = $derived(filtradas.length ? Math.round((cerradas / filtradas.length) * 100) : 0);

  onMount(async () => {
    const [r, s, cat] = await Promise.allSettled([
      reportesRepo.solicitudes(),
      solicitudesRepo.listar(),
      cargarCatalogos()
    ]);
    if (r.status === 'fulfilled') resumen = r.value;
    else errorResumen = r.reason.message;
    if (s.status === 'fulfilled') solicitudes = s.value;
    else error = s.reason.message;
    if (cat.status === 'fulfilled') {
      categorias = cat.value.categorias;
      usuarios = cat.value.usuarios;
    }
    cargando = false;
  });

  function limpiar() {
    desde = '';
    hasta = '';
  }
</script>

<div class="page-head">
  <div>
    <h1>Reportes y estadísticas</h1>
    <p>Indicadores generales del estado de las solicitudes</p>
  </div>
</div>

{#if cargando}
  <Spinner />
{:else}
  <h2>Resumen del sistema</h2>
  {#if errorResumen}
    <div class="alert error">{errorResumen}</div>
  {:else if seccionesResumen.length === 0}
    <div class="card"><p class="vacio">El reporte no devolvió datos.</p></div>
  {:else}
    <div class="grid grid-2">
      {#each seccionesResumen as sec}
        <div class="card">
          <h3>{sec.titulo}</h3>
          <BarList items={sec.items} />
        </div>
      {/each}
    </div>
  {/if}

  <h2 style="margin-top:1.75rem">Análisis por periodo y responsable</h2>
  {#if error}
    <div class="alert error">{error}</div>
  {:else}
    <div class="card">
      <div class="filtros" style="align-items:flex-end">
        <div><label for="desde">Desde</label><input id="desde" type="date" bind:value={desde} /></div>
        <div><label for="hasta">Hasta</label><input id="hasta" type="date" bind:value={hasta} /></div>
        <div><button class="btn secondary" onclick={limpiar}>Quitar filtros</button></div>
      </div>
      <div class="grid grid-cards">
        <div class="stat"><div class="num">{filtradas.length}</div><div class="lbl">Solicitudes</div></div>
        <div class="stat"><div class="num">{porcentaje}%</div><div class="lbl">Resueltas o cerradas</div></div>
        <div class="stat"><div class="num">{sinAsignar}</div><div class="lbl">Sin asignar</div></div>
      </div>
    </div>

    <div class="grid grid-2" style="margin-top:1rem">
      <div class="card"><h3>Por estado</h3><BarList items={porEstado} /></div>
      <div class="card"><h3>Por prioridad</h3><BarList items={porPrioridad} /></div>
      <div class="card"><h3>Por categoría</h3><BarList items={porCategoria} /></div>
      <div class="card"><h3>Por responsable</h3><BarList items={porResponsable} /></div>
    </div>
  {/if}
{/if}
