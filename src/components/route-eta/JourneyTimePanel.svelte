<script lang="ts">
  import { db } from "../../stores/db";
  import { language, t } from "../../stores/language";
  import { fetchEstJourneyTime } from "hk-bus-eta";

  let { routeId, stopId }: { routeId: string; stopId: string } = $props();

  let route = $derived($db.routeList?.[routeId]);
  let stops = $derived(route ? Object.values(route.stops)[0] || [] : []);
  let startSeq = $state(0);
  let minutes = $state<number[]>([]);
  let loading = $state(false);

  $effect(() => {
    const idx = stops.indexOf(stopId);
    startSeq = Math.max(idx, 0);
  });

  $effect(() => {
    if (!route || stops.length === 0) return;
    const controller = new AbortController();
    minutes = [];
    loading = true;
    const from = startSeq;
    (async () => {
      let total = 0;
      const next: number[] = [];
      for (let seq = from; seq < stops.length - 1; ++seq) {
        const jt = await fetchEstJourneyTime({
          route,
          stopList: $db.stopList,
          holidays: $db.holidays || [],
          startSeq: seq,
          endSeq: seq + 1,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        total += jt;
        next.push(total);
        minutes = [...next];
      }
    })()
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) loading = false;
      });
    return () => controller.abort();
  });
</script>

<div class="panel">
  {#each stops as sid, idx}
    {@const stop = $db.stopList[sid]}
    {@const offset = idx - startSeq - 1}
    <button type="button" class="step" class:active={idx >= startSeq} class:before={idx < startSeq} onclick={() => (startSeq = idx)}>
      <span class="dot">{idx >= startSeq ? "●" : "○"}</span>
      <span class="name">{stop ? ($language === "en" ? stop.name.en : stop.name.zh) : sid}</span>
      <span class="meta">
        {#if idx === startSeq}{$t("起點")}
        {:else if idx > startSeq}
          {#if loading && offset === minutes.length}…
          {:else if minutes[offset] !== undefined}
            <strong>{Math.round(minutes[offset])}</strong> {$t("分鐘")}
          {:else}-
          {/if}
        {/if}
      </span>
    </button>
  {/each}
</div>

<style>
  .panel { flex: 1; overflow: auto; padding-bottom: env(safe-area-inset-bottom); }
  .step {
    display: grid; grid-template-columns: 24px 1fr auto; gap: 8px; align-items: center;
    width: 100%; text-align: left; border: none; background: transparent;
    padding: 8px 4px; cursor: pointer; color: inherit; font: inherit;
  }
  .step.before { opacity: 0.45; }
  .dot { color: var(--color-primary); }
  .meta strong { color: var(--color-warning); font-size: 1.1em; }
</style>
