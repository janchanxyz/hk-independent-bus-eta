<script lang="ts">
  import { language, t } from "../../stores/language";
  import { db } from "../../stores/db";
  import { navigate, langPath } from "../../lib/router";
  import type { SearchRoute } from "./SearchMap.svelte";
  import { formatPlanMinutes, type PlanEstimate } from "../../lib/journeyEstimate";
  import { PLAN_RETURN_KEY } from "../../lib/planQuery";

  let {
    routes,
    idx,
    expanded = false,
    onSelect,
    minutes = null,
    planUrl = "",
    breakdown = null,
  }: {
    routes: SearchRoute[];
    idx: number;
    expanded?: boolean;
    onSelect: (idx: number) => void;
    /** Estimated total journey minutes, null while unknown. */
    minutes?: number | null;
    /** 規劃 URL (with query) to return to from the route 詳情 page. */
    planUrl?: string;
    /** Ride / walking / waiting parts behind the total, if known. */
    breakdown?: PlanEstimate | null;
  } = $props();

  let timeText = $derived(formatPlanMinutes(minutes, $language));
  const mins = (n: number) => Math.max(0, Math.round(n));
  let breakdownText = $derived(
    breakdown
      ? $language === "en"
        ? `Ride ${mins(breakdown.ride)} · Walk ${mins(breakdown.walk)} · Wait ${mins(breakdown.wait)} min`
        : `乘車 ${mins(breakdown.ride)} · 步行 ${mins(breakdown.walk)} · 候車 ${mins(breakdown.wait)} 分鐘`
      : ""
  );

  function openDetails(e: MouseEvent, routeId: string, on: number) {
    e.stopPropagation();
    e.preventDefault();
    const target = langPath($language, "route/" + routeId + "/" + on);
    if (planUrl) {
      // Make the current history entry the searched 規劃 URL so browser Back
      // returns to the same result list, and remember it for the back button.
      history.replaceState(history.state, "", planUrl);
      navigate(target, false, { [PLAN_RETURN_KEY]: planUrl });
    } else {
      navigate(target);
    }
  }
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
              onclick={(e) => openDetails(e, leg.routeId, leg.on)}
            >{$t("詳情") || "詳情"}</a>
          {/if}
        </div>
        {#if i < routes.length - 1}
          <div class="transfer">↓ {$t("轉乘") || "轉乘"}</div>
        {/if}
      {/if}
    {/each}
    {#if timeText}
      <div class="eta-plan">🕐 {$language === "en" ? "Journey" : "預計車程"} {timeText}</div>
      {#if breakdown}
        <div class="eta-breakdown">{breakdownText}</div>
      {/if}
    {/if}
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
  .eta-plan { margin-top: 4px; font-size: 0.85rem; color: var(--color-warning); font-weight: 700; }
  .eta-breakdown { font-size: 0.75rem; color: var(--color-text-secondary); margin-top: 2px; }
  .go { display: inline-block; margin-left: 8px; color: var(--color-primary); }
</style>
