<script lang="ts">
  import { db } from "../stores/db";
  import { language, t } from "../stores/language";
  import { savedStops, updateSavedStops } from "../stores/collection";
  import { navigate, langPath } from "../lib/router";
</script>
<div class="paper">
  <h1 style="padding:12px 16px;margin:0">{$t("車站")}</h1>
  {#if $savedStops.length === 0}
    <p class="empty">未有收藏車站</p>
  {/if}
  {#each $savedStops as stopId}
    {@const stop = $db.stopList[stopId]}
    <button type="button" class="list-item" onclick={() => navigate(langPath($language, "stop/" + stopId))}>
      <div class="meta">{stop ? ($language === "en" ? stop.name.en : stop.name.zh) : stopId}</div>
      <span class="btn" role="presentation" onclick={(e) => { e.stopPropagation(); updateSavedStops(stopId); }}>★</span>
    </button>
  {/each}
</div>
<style>.empty{padding:24px;text-align:center;color:var(--color-text-secondary)}.meta{flex:1}</style>
