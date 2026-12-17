<script lang="ts">
  import { onMount } from "svelte";
  import type { Company, Eta } from "hk-bus-eta";
  import { db } from "../stores/db";
  import { language, t } from "../stores/language";
  import { addRouteSearchHistory, buzz, platformMode, etaFormat } from "../stores/app";
  import { savedEtas, updateSavedEtas } from "../stores/collection";
  import { fetchRouteStopEtas } from "../lib/fetchEtas";
  import { formatEtaDisplay } from "../lib/etaFormat";
  import { navigate, langPath } from "../lib/router";
  import { PLAN_RETURN_KEY } from "../lib/planQuery";
  import { findReverseRouteId, nearestStopSeq } from "../lib/reverseRoute";
  import { getJoyYouFare, toProperCase, getPlatformSymbol } from "../lib/utils";
  import { getDialogStops } from "../lib/stopRoutes";
  import type { RouteParams } from "../lib/router";
  import RouteMap from "../components/map/RouteMap.svelte";
  import TimetableDrawer from "../components/route-eta/TimetableDrawer.svelte";
  import StopDialog from "../components/route-eta/StopDialog.svelte";

  let { params = {} }: { params?: RouteParams } = $props();

  let routeId = $derived(params.id || "");
  let selectedSeq = $state(0);
  let etas = $state<Eta[]>([]);
  let timetableOpen = $state(false);
  let stopDialogOpen = $state(false);
  let planReturn = $state<string | null>(
    typeof history !== "undefined" && history.state && typeof history.state === "object"
      ? ((history.state as Record<string, unknown>)[PLAN_RETURN_KEY] as string) || null
      : null
  );

  function backToPlan() {
    if (!planReturn) return;
    buzz();
    navigate(planReturn);
  }

  $effect(() => {
    if (params.panel != null && params.panel !== "") {
      selectedSeq = Number(params.panel) || 0;
    }
  });

  $effect(() => {
    routeId;
    stopDialogOpen = false;
  });

  let route = $derived($db.routeList?.[routeId]);
  let co = $derived((route?.co || []) as Company[]);
  let stopIds = $derived((co[0] && route?.stops?.[co[0]]) || []);
  let stopId = $derived(stopIds[selectedSeq] || "");

  let dialogStops = $derived(
    route
      ? getDialogStops(co, route.stops || {}, $db.stopMap as any, selectedSeq)
      : []
  );

  let reverseId = $derived(
    route
      ? findReverseRouteId({
          routeId,
          routeList: $db.routeList || {},
          stopList: $db.stopList || {},
          holidays: $db.holidays || [],
          serviceDayMap: $db.serviceDayMap || {},
        })
      : null
  );

  async function loadEtas() {
    if (!route) return;
    etas = await fetchRouteStopEtas({
      route,
      seq: selectedSeq,
      routeId,
      db: $db,
      language: $language,
    });
  }

  $effect(() => {
    routeId;
    selectedSeq;
    route;
    loadEtas();
  });

  onMount(() => {
    if (routeId) addRouteSearchHistory(routeId);
    const id = setInterval(loadEtas, 30000);
    return () => clearInterval(id);
  });

  function selectStop(seq: number) {
    if (seq === selectedSeq) {
      stopDialogOpen = true;
      return;
    }
    selectedSeq = seq;
    navigate(langPath($language, "route/" + routeId + "/" + seq), true);
  }

  function starKey() {
    return routeId + "/" + stopId + "/" + selectedSeq;
  }

  function toggleStar() {
    buzz();
    updateSavedEtas(starKey());
  }

  let starred = $derived($savedEtas.includes(starKey()));

  function goReverse() {
    if (!reverseId) return;
    buzz();
    const seq = nearestStopSeq(reverseId, stopId, $db.routeList || {}, $db.stopList || {});
    navigate(langPath($language, "route/" + reverseId + "/" + seq));
  }

  function shareStop() {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: route?.route || "", url }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(url);
    }
  }

  function openStopInfo() {
    buzz();
    stopDialogOpen = true;
  }

  function fareLine(seq: number) {
    if (!route) return "";
    const parts: string[] = [];
    if (route.fares?.[seq]) parts.push($t("車費") + ": $" + route.fares[seq]);
    if (route.faresHoliday?.[seq]) parts.push($t("假日車費") + ": $" + route.faresHoliday[seq]);
    const joy = getJoyYouFare(route.route, route.co, route.fares ?? null, seq);
    if (joy) parts.push($t("樂悠車費") + ": $" + joy);
    return parts.join("　　");
  }
</script>

{#if !route}
  <div class="paper"><p class="empty">{$t("找不到路線") || "找不到路線"}</p></div>
{:else}
  <div class="paper route-eta">
    {#if planReturn}
      <button type="button" class="back-plan" onclick={backToPlan}>
        ← {$language === "en" ? "Back to route planning results" : "返回規劃結果"}
      </button>
    {/if}
    <div class="route-header">
      <button type="button" class="side reverse" disabled={!reverseId} onclick={goReverse} aria-label={$t("對頭線")}>
        ⇄
        <span>{$t("對頭線")}</span>
      </button>
      <div class="center">
        <div class="route-no-row">
          <h1 class="route-no">{route.route}</h1>
          <button type="button" class="icon" aria-label={$t("收藏")} onclick={toggleStar}>{starred ? "★" : "☆"}</button>
        </div>
        <div class="dest">{$t("往")} {toProperCase(($language === "en" ? route.dest?.en : route.dest?.zh) || "")}</div>
      </div>
      <button type="button" class="side timetable" aria-label={$t("車程")} onclick={() => (timetableOpen = true)}>
        🕐
        <span>{$t("車程")}</span>
      </button>
    </div>

    <div class="map-wrap">
      <RouteMap {routeId} {selectedSeq} />
    </div>

    <div class="stop-list">
      {#each stopIds as sid, seq}
        {@const stop = $db.stopList[sid]}
        <div class="stop-block" class:active={seq === selectedSeq}>
          <button type="button" class="stop-row" onclick={() => selectStop(seq)}>
            <div class="seq">{seq + 1}.</div>
            <div class="meta">
              <div class="name">{stop ? toProperCase($language === "en" ? stop.name.en : stop.name.zh) : sid}</div>
              {#if fareLine(seq)}<div class="fares">{fareLine(seq)}</div>{/if}
            </div>
          </button>
          {#if seq === selectedSeq}
            <div class="etas-row">
              <div class="etas" role="status" aria-live="polite">
                {#each etas.slice(0, 3) as eta}
                  {@const f = formatEtaDisplay(eta.eta, $etaFormat, new Date(), $language)}
                  {@const remarkText = ($language === "en" ? eta.remark?.en : eta.remark?.zh) || ""}
                  {@const platMatch = remarkText.match(/Platform (\d+)/i) || remarkText.match(/月台 ?(\d+)/)}
                  <div class="eta-line">
                    {#if platMatch && $platformMode}
                      <span class="plat">{getPlatformSymbol(Number(platMatch[1]) || 0, $platformMode)}</span>
                    {/if}
                    <span class="eta-primary">{f.primary}</span>
                    {#if f.secondary}<span class="eta-secondary"> {f.secondary}</span>{/if}
                    {#if eta.remark?.zh || eta.remark?.en}
                      <span class="eta-secondary"> · {$language === "en" ? eta.remark?.en : eta.remark?.zh}</span>
                    {/if}
                  </div>
                {:else}
                  <div class="eta-secondary">{$t("未有班次資料")}</div>
                {/each}
              </div>
              <div class="eta-actions">
                <button type="button" class="icon" aria-label={$t("車站資訊")} onclick={openStopInfo}>ℹ️</button>
                <button type="button" class="icon" aria-label={$t("分享")} onclick={shareStop}>🔗</button>
                <button type="button" class="icon" aria-label={$t("收藏")} onclick={toggleStar}>{starred ? "★" : "☆"}</button>
              </div>
            </div>
          {/if}
        </div>
      {/each}
    </div>
  </div>

  <TimetableDrawer
    {routeId}
    {stopId}
    open={timetableOpen}
    onClose={() => (timetableOpen = false)}
  />
  <StopDialog
    open={stopDialogOpen}
    stops={dialogStops}
    onClose={() => (stopDialogOpen = false)}
  />
{/if}

<style>
  .route-eta { overflow: hidden; }
  .back-plan { align-self: flex-start; margin: 6px 8px 0; border: none; background: var(--color-bg); color: var(--color-primary); font: inherit; font-weight: 700; padding: 6px 10px; border-radius: 8px; cursor: pointer; }
  .route-header { display: flex; align-items: stretch; gap: 4px; padding: 8px; background: var(--color-bg); }
  .side { display: flex; flex-direction: column; align-items: center; justify-content: center;
    border: none; background: transparent; color: inherit; cursor: pointer; min-width: 56px; font: inherit; gap: 2px; }
  .side:disabled { opacity: 0.35; }
  .side span { font-size: 0.7rem; }
  .center { flex: 1; text-align: center; min-width: 0; }
  .route-no-row { display: flex; align-items: center; justify-content: center; gap: 6px; }
  .route-no { margin: 0; font-size: 1.6rem; }
  .dest { font-size: 0.85rem; }
  .map-wrap { height: 180px; background: #ddd; }
  .stop-list { flex: 1; overflow: auto; }
  .stop-block.active { background: var(--color-bg-contrast); }
  .stop-row { display: flex; gap: 8px; width: 100%; text-align: left; border: none; background: transparent;
    padding: 10px 12px; cursor: pointer; color: inherit; font: inherit; }
  .seq { font-weight: 700; min-width: 28px; }
  .name { font-weight: 700; }
  .fares { font-size: 0.8rem; color: var(--color-text-secondary); margin-top: 2px; }
  .etas-row { display: flex; justify-content: space-between; padding: 0 12px 10px 40px; gap: 8px; }
  .etas { flex: 1; }
  .eta-actions { display: flex; gap: 2px; }
  .icon { border: none; background: transparent; cursor: pointer; font-size: 1.1rem; padding: 4px; }
  .plat { margin-right: 4px; }
  .empty { padding: 24px; text-align: center; }
</style>

