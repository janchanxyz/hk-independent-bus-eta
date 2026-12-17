<script lang="ts">
  import { t } from "../../stores/language";
  import {
    etaFormat,
    toggleEtaFormat,
    busSortOrder,
    isRouteFilter,
    numPadOrder,
    energyMode,
    annotateScheduled,
    isRecentSearchShown,
    vibrateDuration,
  } from "../../stores/app";
  import { colorMode, toggleColorMode, fontSize } from "../../stores/theme";
  import { ETA_FORMAT_STR } from "../../lib/constants";

  let { open = false, onClose = () => {} }: { open?: boolean; onClose?: () => void } = $props();
</script>

{#if open}
  <div class="backdrop" role="presentation">
    <div class="dialog" role="dialog" aria-modal="true" tabindex="-1">
      <h2>{$t("個性化設定")}</h2>
      <div class="row"><span>{$t("日夜模式")}</span><button type="button" onclick={() => toggleColorMode()}>{$colorMode}</button></div>
      <div class="row"><span>{$t("到站時間顯示")}</span><button type="button" onclick={() => toggleEtaFormat()}>{ETA_FORMAT_STR[$etaFormat]}</button></div>
      <div class="row"><span>{$t("路線排序")}</span><button type="button" onclick={() => busSortOrder.update((v) => (v === "KMB first" ? "CTB first" : "KMB first"))}>{$busSortOrder}</button></div>
      <div class="row"><span>{$t("篩選路線")}</span><button type="button" onclick={() => isRouteFilter.update((v) => !v)}>{$isRouteFilter ? "ON" : "OFF"}</button></div>
      <div class="row"><span>{$t("鍵盤順序")}</span><button type="button" onclick={() => numPadOrder.update((v) => (v === "123456789c0b" ? "789456123c0b" : "123456789c0b"))}>{$numPadOrder.startsWith("123") ? "123" : "789"}</button></div>
      <div class="row"><span>{$t("字體大小")}</span><input type="range" min="12" max="22" bind:value={$fontSize} /></div>
      <div class="row"><span>{$t("震動")}</span><button type="button" onclick={() => vibrateDuration.update((v) => (v ? 0 : 15))}>{$vibrateDuration ? "ON" : "OFF"}</button></div>
      <div class="row"><span>{$t("節能模式") || "節能模式"}</span><button type="button" onclick={() => energyMode.update((v) => !v)}>{$energyMode ? "ON" : "OFF"}</button></div>
      <div class="row"><span>{$t("最近搜尋") || "最近搜尋"}</span><button type="button" onclick={() => isRecentSearchShown.update((v) => !v)}>{$isRecentSearchShown ? "ON" : "OFF"}</button></div>
      <button type="button" class="close" onclick={onClose}>{$t("關閉") || "關閉"}</button>
    </div>
  </div>
{/if}

<style>
  .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 1400; display: flex; align-items: flex-end; justify-content: center; }
  .dialog { background: var(--color-bg-paper); color: var(--color-text); width: 100%; max-width: 444px; max-height: 85vh; overflow: auto; border-radius: 12px 12px 0 0; padding: 16px; }
  .row { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--color-bg-contrast); gap: 8px; }
  .row button, .close { border: 1px solid var(--color-bg-contrast); background: var(--color-bg); border-radius: 8px; padding: 6px 10px; cursor: pointer; }
  .close { width: 100%; margin-top: 12px; padding: 12px; }
</style>
