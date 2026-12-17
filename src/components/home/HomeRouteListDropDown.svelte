<script lang="ts">
  import { t } from "../../stores/language";
  import { parseRouteStrings } from "../../lib/nearby";
  import SuccinctTimeReport from "./SuccinctTimeReport.svelte";

  let { name, routeStrings }: { name: string; routeStrings: string } = $props();
  let open = $state(true);
  let items = $derived(parseRouteStrings(routeStrings));
</script>

{#if items.length}
  <section class="section">
    <button type="button" class="head" onclick={() => (open = !open)}>
      <span>{name}</span>
      <span>{open ? "▾" : "▸"} ({items.length})</span>
    </button>
    {#if open}
      <div class="body">
        {#each items as item}
          <SuccinctTimeReport routeId={item.routeId} seq={item.seq} />
        {/each}
      </div>
    {/if}
  </section>
{/if}

<style>
  .section { margin-bottom: 8px; }
  .head {
    width: 100%;
    display: flex;
    justify-content: space-between;
    padding: 10px 12px;
    border: none;
    background: var(--color-bg);
    font-weight: 700;
    cursor: pointer;
    color: inherit;
  }
  .body { background: var(--color-bg-paper); }
</style>
