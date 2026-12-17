<script lang="ts">
  import { onMount } from "svelte";
  import type { Company, Eta } from "hk-bus-eta";
  import { db, isTodayHoliday } from "../../stores/db";
  import { language } from "../../stores/language";
  import { isRouteFilter } from "../../stores/app";
  import { fetchStopEtas } from "../../lib/stopRoutes";
  import SuccinctTimeReport from "../home/SuccinctTimeReport.svelte";

  let {
    stops,
    isFocus = true,
  }: {
    stops: Array<[Company, string]>;
    isFocus?: boolean;
  } = $props();

  let rows = $state<Array<[string, Eta[]]>>([]);
  let loading = $state(true);

  async function load() {
    if (!isFocus || !stops.length) {
      rows = [];
      loading = false;
      return;
    }
    loading = true;
    rows = await fetchStopEtas({
      stopKeys: stops,
      routeList: $db.routeList || {},
      stopList: $db.stopList || {},
      holidays: $db.holidays || [],
      serviceDayMap: $db.serviceDayMap || {},
      language: $language,
      isRouteFilter: $isRouteFilter,
      isTodayHoliday: $isTodayHoliday,
    });
    loading = false;
  }

  $effect(() => {
    stops;
    isFocus;
    $db.routeList;
    load();
  });

  onMount(() => {
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  });
</script>

{#if loading && rows.length === 0}
  <div class="loading">…</div>
{:else}
  {#each rows as [key]}
    {@const parts = key.split("/")}
    <SuccinctTimeReport routeId={parts[0]} seq={Number(parts[1] || 0)} />
  {/each}
{/if}

<style>
  .loading { padding: 24px; text-align: center; }
</style>
