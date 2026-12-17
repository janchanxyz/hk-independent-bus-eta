<script lang="ts">
  import { onMount } from "svelte";
  import { db } from "../../stores/db";
  import { etaFormat, refreshInterval } from "../../stores/app";
  import { language } from "../../stores/language";
  import { fetchRouteStopEtas } from "../../lib/fetchEtas";
  import { formatEtaDisplay } from "../../lib/etaFormat";
  import type { Eta } from "hk-bus-eta";

  let { routeId, seq }: { routeId: string; seq: number } = $props();
  let etas = $state<Eta[]>([]);

  async function load() {
    const route = $db.routeList?.[routeId];
    if (!route) return;
    etas = await fetchRouteStopEtas({
      route,
      seq,
      routeId,
      db: $db,
      language: $language,
    });
  }

  onMount(() => {
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  });
</script>

<div class="etas">
  {#each etas.slice(0, 3) as eta, i}
    {@const f = formatEtaDisplay(eta.eta, $etaFormat, new Date(), $language)}
    <div class="eta" class:primary={i === 0}>
      <span class="eta-primary">{f.primary}</span>
      {#if f.secondary}<span class="eta-secondary">({f.secondary})</span>{/if}
    </div>
  {:else}
    <div class="eta-secondary">-</div>
  {/each}
</div>

<style>
  .etas { text-align: right; min-width: 72px; }
  .eta { font-size: 0.9rem; }
  .eta.primary .eta-primary { font-size: 1rem; }
</style>
