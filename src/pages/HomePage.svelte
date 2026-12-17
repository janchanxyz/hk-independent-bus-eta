<script lang="ts">
  import { onMount } from "svelte";
  import { db, isTodayHoliday } from "../stores/db";
  import { language, t } from "../stores/language";
  import {
    effectiveLocation,
    searchRange,
    isRouteFilter,
    requestGeolocation,
    geoPermission,
  } from "../stores/app";
  import { savedEtas, collections } from "../stores/collection";
  import { getNearbyRouteStrings } from "../lib/nearby";
  import type { RouteParams } from "../lib/router";
  import type { TransportType } from "../@types/types";
  import SearchRangeController from "../components/home/SearchRangeController.svelte";
  import HomeRouteListDropDown from "../components/home/HomeRouteListDropDown.svelte";
  import SuccinctTimeReport from "../components/home/SuccinctTimeReport.svelte";
  import NoticeCard from "../components/layout/NoticeCard.svelte";

  let { params = {} }: { params?: RouteParams } = $props();
  let homeTab = $state(localStorage.getItem("homeTab") || "nearby");

  onMount(() => {
    requestGeolocation();
  });

  $effect(() => {
    if (params.collectionName) homeTab = params.collectionName;
  });

  function setTab(v: string) {
    homeTab = v;
    localStorage.setItem("homeTab", v);
  }

  let nearbyGrouped = $derived(
    getNearbyRouteStrings({
      geolocation: $effectiveLocation,
      stopList: $db.stopList || {},
      routeList: $db.routeList || {},
      isRouteFilter: $isRouteFilter,
      isTodayHoliday: $isTodayHoliday,
      serviceDayMap: $db.serviceDayMap || {},
      searchRange: $searchRange,
    })
  );

  let noNearby = $derived(
    Object.values(nearbyGrouped)
      .map((s) => (s || "").split("|").every((item) => item === ""))
      .every(Boolean)
  );

  let savedItems = $derived(
    $savedEtas
      .map((key) => {
        const [routeId, , seqStr] = key.split("/");
        return { routeId, seq: Number(seqStr) || 0 };
      })
      .filter((x) => $db.routeList?.[x.routeId])
  );

  const typeOrder: TransportType[] = ["bus", "minibus", "lightRail", "mtr", "ferry"];
</script>

<div class="paper">
  <h1 class="visually-hidden">{$t("Dashboard")} - {$t("巴士到站預報 App")}</h1>
  <div class="tabs" role="tablist">
    <button type="button" class="tab" class:active={homeTab === "nearby"} onclick={() => setTab("nearby")}>
      <span class="ico" aria-hidden="true">📍</span>{$t("附近")}
    </button>
    <button type="button" class="tab" class:active={homeTab === "saved"} onclick={() => setTab("saved")}>
      <span class="ico" aria-hidden="true">⭐</span>{$t("常用")}
    </button>
    <button type="button" class="tab" class:active={homeTab === "collections"} onclick={() => setTab("collections")}>
      <span class="ico" aria-hidden="true">🔖</span>{$t("收藏")}
    </button>
    {#each $collections as col}
      <button type="button" class="tab" class:active={homeTab === col.name} onclick={() => setTab(col.name)}>{col.name}</button>
    {/each}
  </div>

  <NoticeCard />

  {#if homeTab === "nearby" && $geoPermission !== "granted"}
    <div class="gps-note">
      <p>附近路線而家用緊預設位置，未讀到你的 GPS。</p>
      <button type="button" onclick={() => requestGeolocation()}>使用我的位置</button>
    </div>
  {/if}

  {#if homeTab === "nearby"}
    <SearchRangeController />
  {/if}

  <div class="list">
    {#if homeTab === "nearby"}
      {#if noNearby}
        <p class="empty">{$t("附近未有任何路線")}</p>
      {:else}
        {#each typeOrder as type}
          {#if nearbyGrouped[type]}
            <HomeRouteListDropDown name={$t(type)} routeStrings={nearbyGrouped[type] || ""} />
          {/if}
        {/each}
      {/if}
    {:else if homeTab === "saved"}
      {#if savedItems.length === 0}
        <p class="empty">未有常用路線</p>
      {/if}
      {#each savedItems as item}
        <SuccinctTimeReport routeId={item.routeId} seq={item.seq} />
      {/each}
    {:else if homeTab === "collections"}
      {#each $collections as col}
        <div class="col-block">
          <h3 class="col-title">{col.name}</h3>
          {#if col.list.length === 0}
            <p class="empty small">未有收藏路線</p>
          {:else}
            {#each col.list as key}
              {@const parts = key.split("/")}
              <SuccinctTimeReport routeId={parts[0]} seq={Number(parts[2] || 0)} />
            {/each}
          {/if}
        </div>
      {/each}
    {:else}
      {@const col = $collections.find((c) => c.name === homeTab)}
      {#if !col || col.list.length === 0}
        <p class="empty">未有收藏路線</p>
      {:else}
        {#each col.list as key}
          {@const parts = key.split("/")}
          <SuccinctTimeReport routeId={parts[0]} seq={Number(parts[2] || 0)} />
        {/each}
      {/if}
    {/if}
  </div>
</div>

<style>
  .gps-note {
    margin: 8px;
    padding: 8px 10px;
    border: 1px solid var(--color-text);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: var(--color-bg-paper);
  }
  .gps-note p { margin: 0; font-size: 0.85rem; }
  .gps-note button {
    flex-shrink: 0;
    border: none;
    border-radius: 16px;
    padding: 6px 10px;
    background: var(--color-primary);
    color: #fff;
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }
  .tabs { display: flex; overflow-x: auto; gap: 0; background: var(--color-bg); min-height: 36px; }
  .tab {
    display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0;
    border: none; background: transparent; padding: 6px 12px; cursor: pointer;
    color: var(--color-text-secondary); font: inherit; font-size: 0.8rem; text-transform: none;
  }
  .tab.active { color: var(--color-primary); border-bottom: 2px solid var(--color-primary); }
  .ico { font-size: 0.95rem; }
  .list { flex: 1; overflow: auto; }
  .empty { padding: 24px; text-align: center; color: var(--color-text-secondary); font-weight: 700; }
  .empty.small { padding: 8px; font-weight: 500; }
  .col-title { margin: 12px 16px 4px; font-size: 0.95rem; }
</style>
