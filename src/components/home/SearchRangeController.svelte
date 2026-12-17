<script lang="ts">
  import { t } from "../../stores/language";
  import { searchRange } from "../../stores/app";
  import { DEFAULT_SEARCH_RANGE_OPTIONS, getDistanceWithUnit } from "../../lib/utils";

  const options = DEFAULT_SEARCH_RANGE_OPTIONS; // [100,200,400]

  function label(m: number) {
    const du = getDistanceWithUnit(m);
    return du.distance.toFixed(du.decimalPlace) + $t(du.unit).replace("米", "m").replace("公里", "km");
  }
</script>

<div class="range" role="group" aria-label={$t("搜尋範圍") || "搜尋範圍"}>
  <span class="lbl">{$t("搜尋範圍") || "範圍"}</span>
  <div class="tog">
    {#each options as m}
      <button
        type="button"
        class:active={$searchRange === m}
        onclick={() => searchRange.set(m)}
      >
        {m >= 1000 ? (m / 1000) + "km" : m + "m"}
      </button>
    {/each}
    <button
      type="button"
      class:active={!$searchRange || !options.includes($searchRange)}
      onclick={() => searchRange.set(500)}
      title={$t("自訂") || "自訂"}
    >{$t("自訂") || "自訂"}</button>
  </div>
</div>

<style>
  .range {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    background: var(--color-bg);
  }
  .lbl { font-size: 0.85rem; font-weight: 600; }
  .tog { display: flex; gap: 4px; }
  .tog button {
    border: 1px solid var(--color-primary);
    background: transparent;
    color: var(--color-primary);
    border-radius: 16px;
    padding: 4px 10px;
    font-size: 0.8rem;
    cursor: pointer;
  }
  .tog button.active {
    background: var(--color-primary);
    color: var(--color-primary-contrast, #fff);
  }
  :root:not([data-theme="dark"]) .tog button.active {
    color: #fff;
    background: #444;
    border-color: #444;
  }
</style>
