<script lang="ts">
  import { db } from "../../stores/db";
  import { language, t } from "../../stores/language";
  import { effectiveLocation, geoPermission } from "../../stores/app";
  import { navigate, langPath } from "../../lib/router";
  import { formatDistAndFare } from "../../lib/fares";
  import { companyLabel } from "../../lib/company";
  import SuccinctEtas from "./SuccinctEtas.svelte";

  let { routeId, seq }: { routeId: string; seq: number } = $props();

  let route = $derived($db.routeList?.[routeId]);
  let co = $derived(route?.co?.[0]);
  let stopId = $derived(co && route?.stops?.[co] ? route.stops[co][seq] : "");
  let stop = $derived(stopId ? $db.stopList?.[stopId] : undefined);

  let fareInfo = $derived(
    route && stop
      ? formatDistAndFare({
          stopName: $language === "en" ? stop.name.en : stop.name.zh,
          stopLocation: stop.location,
          userLocation: $effectiveLocation,
          fares: (route as any).fares ?? null,
          faresHoliday: (route as any).faresHoliday ?? null,
          routeNo: route.route,
          co: route.co || [],
          seq,
          t: $t,
          geoGranted: $geoPermission === "granted",
        })
      : null
  );

  let company = $derived(companyLabel(route?.co, $language));
  let dest = $derived(route ? ($language === "en" ? route.dest?.en : route.dest?.zh) : "");

  function open() {
    navigate(langPath($language, "route/" + routeId + "/" + seq));
  }
</script>

{#if route}
  <button type="button" class="list-item row" onclick={open}>
    <div class="left">
      <div class="route-no">{route.route}</div>
      <div class="co">{company}</div>
    </div>
    <div class="meta">
      <div class="dest">{$t("往")} {dest}</div>
      {#if fareInfo}
        <div class="sub">{fareInfo.metaLine}</div>
      {/if}
    </div>
    <SuccinctEtas {routeId} {seq} />
  </button>
{/if}

<style>
  .row { width: 100%; text-align: left; border: none; border-bottom: 1px solid var(--color-bg-contrast); background: var(--color-bg-paper); display: flex; align-items: center; gap: 10px; padding: 10px 12px; cursor: pointer; color: inherit; }
  .row:active { background: var(--color-bg-contrast); }
  .left { min-width: 56px; text-align: center; }
  .route-no { font-weight: 700; font-size: 1.25rem; line-height: 1.1; }
  .co { font-size: 0.7rem; color: var(--color-text-secondary); }
  .meta { flex: 1; min-width: 0; }
  .dest { font-weight: 600; }
  .sub { color: var(--color-text-secondary); font-size: 0.85em; margin-top: 2px; }
</style>
