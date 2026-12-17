<script lang="ts">
  import { db } from "../stores/db";
  import { t } from "../stores/language";
  import { searchRoute, isRecentSearchShown, routeSearchHistory } from "../stores/app";
  import { filterRoutesByPrefix } from "../lib/search";
  import { TRANSPORT_SEARCH_OPTIONS } from "../lib/constants";
  import type { BoardTabType } from "../@types/types";
  import RouteInputPad from "../components/route-board/RouteInputPad.svelte";
  import RouteRow from "../components/route-board/RouteRow.svelte";

  let tab = $state<BoardTabType>("all");
  const tabs: BoardTabType[] = ["recent", "all", "bus", "minibus", "lightRail", "mtr", "ferry"];

  let results = $derived.by(() => {
    if (tab === "recent") {
      return $routeSearchHistory
        .map((id) => ({ id, entry: $db.routeList?.[id] }))
        .filter((x) => x.entry)
        .slice(0, 40) as Array<{ id: string; entry: any }>;
    }
    const companies = new Set(TRANSPORT_SEARCH_OPTIONS[tab] || TRANSPORT_SEARCH_OPTIONS.all);
    return filterRoutesByPrefix($db.routeList || {}, $searchRoute)
      .filter(({ entry }) => (entry.co || []).some((c) => companies.has(c)))
      .slice(0, 80);
  });
</script>

<div class="paper board">
  <div class="tabs" role="tablist">
    {#each tabs as key}
      {#if key !== "recent" || $isRecentSearchShown}
        <button type="button" class="tab" class:active={tab === key} onclick={() => (tab = key)}>
          {#if key === "recent"}∞{:else}{$t(key)}{/if}
        </button>
      {/if}
    {/each}
  </div>

  <div class="list">
    {#if tab === "recent" && results.length === 0}
      <p class="empty">沒有記錄</p>
      <button type="button" class="hint" onclick={() => (tab = "all")}>按此以搜尋「全部」路綫</button>
    {/if}
    {#each results as { id, entry }}
      <RouteRow routeId={id} {entry} />
    {/each}
  </div>

  {#if tab !== "recent"}
    <RouteInputPad boardTab={tab} />
  {/if}
</div>

<style>
  .board { display: flex; flex-direction: column; overflow: hidden; height: 100%; min-height: 0; }
  .board :global(.pad) { flex-shrink: 0; }
  .list { flex: 1 1 auto; min-height: 0; overflow: auto; }
  .list { flex: 1; overflow: auto; }
  .empty, .hint { text-align: center; padding: 12px; }
  .hint { border: none; background: transparent; color: var(--color-warning); cursor: pointer; width: 100%; }
</style>
