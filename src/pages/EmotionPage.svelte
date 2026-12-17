<script lang="ts">
  import type { RouteParams } from "../lib/router";
  import EmotionTabbar from "../components/emotion/EmotionTabbar.svelte";
  import CheckIn from "../components/emotion/CheckIn.svelte";
  import EmotionChart from "../components/emotion/EmotionChart.svelte";
  import SympathyTab from "../components/emotion/SympathyTab.svelte";

  let { params = {} }: { params?: RouteParams } = $props();
  let tab = $derived(params.tab || "check-in");
</script>

<div class="paper emotion">
  <EmotionTabbar {tab} />
  <div class="body">
    {#if tab === "chart"}
      <EmotionChart />
    {:else if tab === "sympathy"}
      <SympathyTab />
    {:else}
      <CheckIn />
    {/if}
  </div>
</div>

<style>
  .emotion { display: flex; flex-direction: column; overflow: hidden; }
  .body { flex: 1; overflow: auto; }
</style>
