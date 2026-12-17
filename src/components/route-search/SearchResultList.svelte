<script lang="ts">
  import { language, t } from "../../stores/language";
  import { db } from "../../stores/db";
  import { navigate, langPath } from "../../lib/router";
  import type { SearchRoute } from "./SearchMap.svelte";

  let {
    routes,
    idx,
    expanded = false,
    onSelect,
  }: {
    routes: SearchRoute[];
    idx: number;
    expanded?: boolean;
    onSelect: (idx: number) => void;
  } = $props();
</script>

<button type="button" class="card" class:expanded onclick={() => onSelect(idx)}>
  <div class="idx">#{idx + 1}</div>
  <div class="legs">
    {#each routes as leg, i}
      {@const entry = $db.routeList?.[leg.routeId]}
      {#if entry}
        {@const co = entry.co?.[0]}
        {@const stops = (co && entry.stops?.[co]) || []}
        {@const onStop = $db.stopList?.[stops[leg.on]]}
        {@const offStop = $db.stopList?.[stops[leg.off]]}
        {@const fare = entry.fares?.[leg.on]}
        <div class="leg">
          <span class="route">{entry.route}</span>
          <span class="dir">
            {onStop?.name?.[$language] || ""}
            {#if fare} ({'$'}{fare}){/if}
            → {offStop?.name?.[$language] || ""}
          </span>
          {#if expanded}
            <a
              class="go"
              href={langPath($language, "route/" + leg.routeId + "/" + leg.on)}
              onclick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                navigate(langPath($language, "route/" + leg.routeId + "/" + leg.on));
              }}
            >{$t("詳情") || "詳情"}</a>
          {/if}
        </div>
        {#if i < routes.length - 1}
          <div class="transfer">↓ {$t("轉乘") || "轉乘"}</div>
        {/if}
      {/if}
    {/each}
  </div>
</button>

<style>
  .card {
    display: flex; gap: 12px; width: 100%; text-align: left;
    border: none; border-bottom: 1px solid var(--color-bg-contrast);
    background: var(--color-bg-paper); padding: 12px; cursor: pointer; color: inherit; font: inherit;
  }
  .card.expanded { background: var(--color-bg); }
  .idx { font-weight: 700; color: var(--color-primary); min-width: 28px; }
  .leg { margin-bottom: 4px; }
  .route { font-weight: 700; margin-right: 8px; }
  .dir { color: var(--color-text-secondary); font-size: 0.9rem; }
  .transfer { font-size: 0.8rem; color: var(--color-warning); margin: 4px 0; }
  .go { display: inline-block; margin-left: 8px; color: var(--color-primary); }
</style>
