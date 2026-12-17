<script lang="ts">
  import { t } from "../../stores/language";
  import JourneyTimePanel from "./JourneyTimePanel.svelte";
  import TimeTable from "./TimeTable.svelte";

  let {
    routeId,
    stopId,
    open = false,
    onClose,
  }: {
    routeId: string;
    stopId: string;
    open?: boolean;
    onClose: () => void;
  } = $props();

  let tab = $state<"jt" | "schedule">("jt");
</script>

{#if open}
  <div class="backdrop" role="presentation" onclick={onClose}></div>
  <div class="drawer" role="dialog" aria-label={$t("車程")}>
    <div class="tabs" role="tablist">
      <button type="button" class="tab" class:active={tab === "jt"} onclick={() => (tab = "jt")}>{$t("車程")}</button>
      <button type="button" class="tab" class:active={tab === "schedule"} onclick={() => (tab = "schedule")}>{$t("時間表")}</button>
      <button type="button" class="close" aria-label="close" onclick={onClose}>✕</button>
    </div>
    {#if tab === "jt"}
      <JourneyTimePanel {routeId} {stopId} />
    {:else}
      <TimeTable {routeId} />
    {/if}
  </div>
{/if}

<style>
  .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.35); z-index: 50; }
  .drawer {
    position: fixed; top: 0; right: 0; bottom: 0; z-index: 51;
    width: 80%; max-width: 320px; background: var(--color-bg);
    padding: env(safe-area-inset-top) 0 0 16px;
    display: flex; flex-direction: column; overflow: hidden;
    box-shadow: -4px 0 16px rgba(0,0,0,0.2);
  }
  .tabs { display: flex; align-items: center; gap: 4px; min-height: 36px; }
  .tab {
    border: none; background: transparent; padding: 6px 12px; cursor: pointer;
    color: var(--color-text-secondary); font: inherit; text-transform: none;
  }
  .tab.active { color: var(--color-primary); border-bottom: 2px solid var(--color-primary); }
  .close { margin-left: auto; margin-right: 8px; border: none; background: transparent; cursor: pointer; font-size: 1.1rem; }
</style>
