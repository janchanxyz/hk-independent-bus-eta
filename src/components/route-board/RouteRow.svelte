<script lang="ts">
  import { language, t } from "../../stores/language";
  import { companyLabel } from "../../lib/company";
  import { toProperCase } from "../../lib/utils";
  import { navigate, langPath } from "../../lib/router";
  import type { RouteListEntry } from "hk-bus-eta";

  let { routeId, entry }: { routeId: string; entry: RouteListEntry } = $props();

  let company = $derived(companyLabel(entry.co, $language));
  let dest = $derived(toProperCase(($language === "en" ? entry.dest?.en : entry.dest?.zh) || ""));
  let orig = $derived(toProperCase(($language === "en" ? entry.orig?.en : entry.orig?.zh) || ""));
  let label = $derived($t("路線") + " " + entry.route + " " + $t("往") + " " + dest);
</script>

<button
  type="button"
  class="row"
  onclick={() => navigate(langPath($language, "route/" + routeId))}
  aria-label={label}
>
  <div class="left">
    <div class="no">{entry.route}</div>
    <div class="co">{company}</div>
  </div>
  <div class="term">
    <div class="dest"><span class="to">{$t("往")}</span> {dest}</div>
    <div class="orig">{orig}</div>
  </div>
</button>

<style>
  .row { display: grid; grid-template-columns: 25% 75%; width: 100%; text-align: left; border: none; border-bottom: 1px solid var(--color-bg-contrast); background: var(--color-bg-paper); padding: 8px 16px; cursor: pointer; color: inherit; font: inherit; }
  .left { text-align: center; }
  .no { font-size: 1.35rem; font-weight: 700; }
  .co { font-size: 0.7rem; color: var(--color-text-secondary); }
  .dest { font-weight: 700; }
  .to { margin-right: 4px; }
  .orig { color: var(--color-text-secondary); font-size: 0.9rem; margin-top: 2px; }
</style>
