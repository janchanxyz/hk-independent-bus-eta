<script lang="ts">
  import type { Company } from "hk-bus-eta";
  import { db } from "../../stores/db";
  import { language, t } from "../../stores/language";
  import { savedStops, updateSavedStops } from "../../stores/collection";
  import { navigate, langPath } from "../../lib/router";
  import StopRouteList from "./StopRouteList.svelte";

  let {
    open = false,
    stops,
    onClose,
  }: {
    open?: boolean;
    stops: Array<[Company, string]>;
    onClose: () => void;
  } = $props();

  let primary = $derived(stops[0]);
  let stopId = $derived(primary?.[1] || "");
  let stop = $derived($db.stopList?.[stopId]);
  let bookmarkKey = $derived(primary ? primary.join("|") : "");
  let bookmarked = $derived($savedStops.includes(bookmarkKey));

  function openMaps(mode: "dir" | "q") {
    const loc = stop?.location;
    if (!loc) return;
    const url = mode === "dir"
      ? `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}&travelmode=walking`
      : `https://www.google.com/maps/?q=${loc.lat},${loc.lng}`;
    window.open(url, "_blank");
  }
</script>

{#if open && primary}
  <div class="backdrop" role="presentation" onclick={onClose}></div>
  <div class="dialog" role="dialog" aria-label={$t("車站資訊")}>
    <div class="title">
      <div class="left">
        <button type="button" class="icon" aria-label={$t("收藏")} onclick={() => updateSavedStops(bookmarkKey)}>
          {bookmarked ? "🔖" : "📑"}
        </button>
        <strong>{stop ? ($language === "en" ? stop.name.en : stop.name.zh) : stopId}</strong>
        <button type="button" class="icon" aria-label="directions" onclick={() => openMaps("dir")}>🧭</button>
        <button type="button" class="icon" aria-label="map" onclick={() => openMaps("q")}>🗺️</button>
        <button type="button" class="icon" aria-label="open stop" onclick={() => { onClose(); navigate(langPath($language, "stop/" + stopId)); }}>↗</button>
      </div>
      <button type="button" class="icon" aria-label="close" onclick={onClose}>✕</button>
    </div>
    <div class="body">
      <StopRouteList {stops} isFocus={open} />
    </div>
  </div>
{/if}

<style>
  .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.35); z-index: 60; }
  .dialog {
    position: fixed; left: 0; right: 0; top: 90px; bottom: 0; z-index: 61;
    background: var(--color-bg-paper); display: flex; flex-direction: column;
    border-radius: 12px 12px 0 0; overflow: hidden;
  }
  .title {
    display: flex; justify-content: space-between; align-items: center;
    padding: 8px 12px; border-bottom: 1px solid var(--color-bg-contrast);
  }
  .left { display: flex; align-items: center; gap: 4px; min-width: 0; }
  .left strong { margin: 0 4px; }
  .icon { border: none; background: transparent; cursor: pointer; font-size: 1.1rem; padding: 4px; }
  .body { flex: 1; overflow: auto; }
</style>
