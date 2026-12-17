<script lang="ts">
  import { onDestroy } from "svelte";
  import { db } from "../stores/db";
  import { language, t } from "../stores/language";
  import { effectiveLocation, energyMode, buzz } from "../stores/app";
  import AddressInput from "../components/route-search/AddressInput.svelte";
  import SearchMap from "../components/route-search/SearchMap.svelte";
  import SearchResultList from "../components/route-search/SearchResultList.svelte";
  import type { Address } from "../lib/geocode";
  import type { SearchRoute } from "../components/route-search/SearchMap.svelte";

  let start = $state<Address | null>(null);
  let end = $state<Address | null>(null);
  let status = $state<"ready" | "rendering" | "waiting">("ready");
  let result = $state<SearchRoute[][]>([]);
  let resultIdx = $state(0);
  let worker: Worker | null = null;

  function terminate() {
    worker?.terminate();
    worker = null;
  }

  onDestroy(terminate);

  $effect(() => {
    if (!end) {
      terminate();
      status = "ready";
      result = [];
      return;
    }
    const startLoc = start?.location || $effectiveLocation;
    if (!startLoc) return;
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
        result = [...result, ...routes].sort((a, b) => a.length - b.length);
      }
    };
    worker.postMessage({
      routeList: $db.routeList,
      stopList: $db.stopList,
      start: startLoc,
      end: end.location,
      maxDepth: 2,
    });
    return () => terminate();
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
      start={start?.location || $effectiveLocation}
      end={end?.location || null}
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
