<script lang="ts">
  import { onDestroy } from "svelte";
  import { get } from "svelte/store";
  import { db } from "../stores/db";
  import { langPath } from "../lib/router";
  import { t } from "../stores/language";
  import { effectiveLocation, energyMode, buzz } from "../stores/app";
  import AddressInput from "../components/route-search/AddressInput.svelte";
  import SearchMap from "../components/route-search/SearchMap.svelte";
  import SearchResultList from "../components/route-search/SearchResultList.svelte";
  import type { Address } from "../lib/geocode";
  import type { SearchRoute } from "../components/route-search/SearchMap.svelte";
  import {
    buildSearchWorkerPayload,
    mergeRouteResults,
    resolvePlanStart,
  } from "../lib/routePlan";
  import { decodePlanQuery, encodePlanQuery } from "../lib/planQuery";
  import { estimatePlan, type PlanEstimate } from "../lib/journeyEstimate";
  import { language } from "../stores/language";

  // Restore a previous 規劃 search from the URL query (e.g. returning from 詳情).
  const restored =
    typeof window !== "undefined"
      ? decodePlanQuery(window.location.search)
      : { start: null, end: null, idx: 0 };

  let start = $state<Address | null>(restored.start);
  let end = $state<Address | null>(restored.end);
  let status = $state<"ready" | "rendering" | "waiting">("ready");
  let result = $state<SearchRoute[][]>([]);
  let resultIdx = $state(restored.idx);
  let pendingIdx = restored.idx;
  let minutesByKey = $state<Record<string, PlanEstimate | null>>({});
  let mapStart = $state(get(effectiveLocation));
  let worker: Worker | null = null;

  function terminate() {
    worker?.terminate();
    worker = null;
  }

  onDestroy(terminate);

  // Re-run only when start/end or the DB change — not on every GPS tick.
  // start/end come from $state proxies; plain-copy lat/lng before postMessage.
  $effect(() => {
    const routeList = $db.routeList;
    const stopList = $db.stopList;
    const startAddr = start;
    const endAddr = end;

    if (!endAddr?.location) {
      terminate();
      status = "ready";
      result = [];
      mapStart = startAddr?.location
        ? { lat: startAddr.location.lat, lng: startAddr.location.lng }
        : get(effectiveLocation);
      return;
    }

    if (!routeList || !Object.keys(routeList).length) {
      status = "waiting";
      return;
    }

    const startLoc = resolvePlanStart(startAddr, get(effectiveLocation));
    const payload = buildSearchWorkerPayload({
      routeList,
      stopList: stopList || {},
      start: startLoc,
      end: endAddr.location,
      maxDepth: 2,
    });
    mapStart = startLoc;
    status = "waiting";
    result = [];
    resultIdx = 0;
    terminate();
    worker = new Worker("/search-worker.js");
    worker.onmessage = (e) => {
      if (e.data?.type === "done") {
        terminate();
        status = e.data.count ? "rendering" : "ready";
        return;
      }
      if (e.data?.type === "result" || Array.isArray(e.data?.value)) {
        const routes = (e.data.value || []) as SearchRoute[][];
        result = mergeRouteResults(result, routes);
      }
    };
    worker.onerror = () => {
      terminate();
      status = "ready";
    };
    try {
      worker.postMessage(payload);
    } catch (err) {
      console.error("search-worker postMessage failed", err);
      terminate();
      status = "ready";
    }
    return () => terminate();
  });

  function planKey(routes: SearchRoute[]) {
    return routes.map((r) => `${r.routeId}/${r.on}-${r.off}`).join("|");
  }

  // Estimates depend on the start/end used (walking), so key by them too.
  function estimateKey(routes: SearchRoute[]) {
    const f = (l: { lat: number; lng: number } | null | undefined) =>
      l ? [l.lat.toFixed(5), l.lng.toFixed(5)].join(",") : "-";
    return planKey(routes) + "@" + f(mapStart) + ">" + f(end?.location);
  }

  // Estimate journey time for each result once results arrive.
  $effect(() => {
    const list = result;
    const routeList = $db.routeList;
    const stopList = $db.stopList;
    if (!list.length || !routeList || !stopList) return;
    let cancelled = false;
    (async () => {
      for (const routes of list) {
        const key = estimateKey(routes);
        if (key in minutesByKey) continue;
        // Same start the search used (chosen address, else GPS/default
        // location at search time) and the chosen destination.
        const m = await estimatePlan(
          routes.map((r) => ({ routeId: r.routeId, on: r.on, off: r.off })),
          routeList,
          stopList,
          $db.holidays || [],
          {
            start: mapStart,
            end: end?.location ?? null,
            serviceDayMap: $db.serviceDayMap,
          }
        );
        if (cancelled) return;
        minutesByKey = { ...minutesByKey, [key]: m };
      }
    })();
    return () => {
      cancelled = true;
    };
  });

  // Apply the restored expanded index once results are present.
  $effect(() => {
    if (pendingIdx > 0 && result.length > pendingIdx) {
      resultIdx = pendingIdx;
      pendingIdx = 0;
    }
  });

  let planUrl = $derived(
    langPath($language, "search") + encodePlanQuery(start, end, resultIdx)
  );

  // Keep the address bar in sync so reloads / shared links keep the search.
  $effect(() => {
    const url = planUrl;
    if (!end) return;
    if (window.location.pathname + window.location.search !== url) {
      history.replaceState(history.state, "", url);
    }
  });

  function swap() {
    buzz();
    const s = start;
    start = end;
    end = s;
  }
</script>

<div class="paper search-page">
  {#if !$energyMode}
    <SearchMap
      start={mapStart}
      end={end?.location ? { lat: end.location.lat, lng: end.location.lng } : null}
      routes={result[resultIdx] || []}
    />
  {/if}

  <div class="inputs">
    <div class="fields">
      <AddressInput
        placeholder={$t("你的位置")}
        value={start}
        onChange={(v) => (start = v)}
      />
      <AddressInput
        placeholder={$t("目的地")}
        value={end}
        onChange={(v) => (end = v)}
      />
    </div>
    <button type="button" class="swap" aria-label={$t("對調起點及終點")} onclick={swap}>🔄</button>
  </div>

  <div class="results">
    {#if !end}
      <div class="desc">
        <h2>{$t("Route Search header")}</h2>
        <hr />
        <p>{$t("Route Search description")}</p>
        <p>{$t("Route Search constraint")}</p>
        <p>1. {$t("Route Search caption 1")}</p>
        <p>2. {$t("Route Search caption 2")}</p>
        <p>3. {$t("Route Search caption 3")}</p>
      </div>
    {:else if (status === "waiting" || status === "rendering") && result.length === 0}
      <div class="progress" role="progressbar" aria-label="loading"></div>
    {:else if result.length}
      {#each result as routes, i}
        <SearchResultList
          {routes}
          idx={i}
          expanded={i === resultIdx}
          minutes={minutesByKey[estimateKey(routes)]?.total ?? null}
          breakdown={minutesByKey[estimateKey(routes)] ?? null}
          {planUrl}
          onSelect={(n) => {
            buzz();
            resultIdx = n;
          }}
        />
      {/each}
    {:else}
      <p class="empty">{$t("找不到合適的巴士路線")}</p>
    {/if}
  </div>
</div>

<style>
  .search-page { display: flex; flex-direction: column; overflow: hidden; }
  .inputs { display: flex; gap: 8px; padding: 8px 12px; align-items: center; }
  .fields { flex: 1; display: flex; flex-direction: column; }
  .swap { border: none; background: transparent; font-size: 1.6rem; cursor: pointer; color: var(--color-primary); padding: 8px; }
  .results { flex: 1; overflow: auto; }
  .desc { padding: 5%; text-align: left; }
  .desc h2 { margin: 0 0 8px; font-size: 1.25rem; }
  .progress { height: 4px; margin: 16px; border-radius: 2px; background: linear-gradient(90deg, var(--color-primary), transparent); animation: slide 1.2s linear infinite; }
  @keyframes slide { from { background-position: 0 0; } to { background-position: 200px 0; } }
  .empty { padding: 24px; text-align: center; }
</style>
