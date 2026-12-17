<script lang="ts">
  import { searchRoute, numPadOrder, updateSearchRouteByButton } from "../../stores/app";
  import { db } from "../../stores/db";
  import { getPossibleChars } from "../../lib/boardPad";
  import type { BoardTabType } from "../../@types/types";

  let { boardTab }: { boardTab: BoardTabType } = $props();

  let possible = $derived(getPossibleChars($db.routeList || {}, $searchRoute, boardTab));
  let keys = $derived(($numPadOrder || "123456789c0b").split(""));
  let letters = $derived(possible.filter((k) => isNaN(parseInt(k, 10))).sort());

  function press(k: string) {
    updateSearchRouteByButton(k);
  }

  function disabled(k: string) {
    if (k === "b" || k === "c") return $searchRoute === "";
    return !possible.includes(k);
  }
</script>

<div class="pad">
  <div class="num">
    {#each keys as k}
      <button type="button" class="key" disabled={disabled(k)} onclick={() => press(k)}>
        {#if k === "b"}⌫{:else if k === "c"}⊘{:else}{k}{/if}
      </button>
    {/each}
  </div>
  <div class="alpha">
    {#each letters as k}
      <button type="button" class="key letter" onclick={() => press(k)}>{k}</button>
    {/each}
  </div>
</div>

<style>
  .pad { display: grid; grid-template-columns: 1fr 0.7fr; gap: 8px; padding: 8px; background: var(--color-bg); }
  .num { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
  .alpha { display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px; align-content: start; }
  .key {
    padding: 14px 0; font-size: 1.25rem; font-weight: 700; border: none; border-radius: 8px;
    background: var(--color-bg-paper); color: var(--color-text); cursor: pointer;
  }
  .key:disabled { opacity: 0.35; }
  .letter { background: var(--color-primary); color: #fff; }
</style>
