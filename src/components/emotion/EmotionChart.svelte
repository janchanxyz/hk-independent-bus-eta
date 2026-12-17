<script lang="ts">
  import { onMount } from "svelte";
  import { checkIns } from "../../stores/emotion";
  import { t } from "../../stores/language";

  let el: HTMLDivElement;

  onMount(() => {
    let unsub = () => {};
    let cancelled = false;
    (async () => {
    const Plotly = (await import("plotly.js-basic-dist")).default as any;
    if (cancelled) return;
    unsub = checkIns.subscribe((rows) => {
      const xs = rows.map((r) => new Date(r.ts));
      const happinessMap: Record<string, number> = { "😄": 6, "😊": 5, "🙂": 4, "😐": 3, "😟": 2, "😫": 1, "😭": 0 };
      const ys = rows.map((r) => happinessMap[r.happiness || "😐"] ?? 3);
      Plotly.newPlot(
        el,
        [{ x: xs, y: ys, type: "scatter", mode: "lines+markers", name: "happiness" }],
        {
          margin: { t: 24, r: 16, b: 40, l: 40 },
          yaxis: { range: [-0.5, 6.5], tickvals: [0,1,2,3,4,5,6], ticktext: ["😭","😫","😟","😐","🙂","😊","😄"] },
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
        },
        { responsive: true, displayModeBar: false }
      );
    });
    })();
    return () => { cancelled = true; unsub(); };
  });
</script>

<div class="wrap">
  <p>{$t("Review")}</p>
  <div class="chart" bind:this={el}></div>
  {#if $checkIns.length === 0}<p>未有記錄</p>{/if}
</div>

<style>
  .wrap { padding: 12px; }
  .chart { width: 100%; height: 320px; }
</style>
