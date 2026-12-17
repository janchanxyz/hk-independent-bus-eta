<script lang="ts">
  import { db } from "../stores/db";
  import { language, t } from "../stores/language";
  import { navigate, langPath } from "../lib/router";
  import type { RouteParams } from "../lib/router";
  let { params = {} }: { params?: RouteParams } = $props();
  let stopId = $derived(params.stopId || "");
  let stop = $derived($db.stopList?.[stopId]);
  let routes = $derived.by(() => {
    const out: Array<{ id: string; route: string; dest: string }> = [];
    for (const [id, route] of Object.entries($db.routeList || {})) {
      for (const co of route.co || []) {
        const stops = route.stops?.[co] || [];
        if (stops.includes(stopId)) {
          out.push({
            id,
            route: route.route,
            dest: ($language === "en" ? route.dest?.en : route.dest?.zh) || "",
          });
          break;
        }
      }
    }
    return out;
  });
</script>
<div class="paper">
  <h1 style="padding:12px 16px;margin:0">{stop ? ($language === "en" ? stop.name.en : stop.name.zh) : stopId}</h1>
  {#each routes as r}
    <button type="button" class="list-item" onclick={() => navigate(langPath($language, "route/" + r.id))}>
      <div class="route-no">{r.route}</div>
      <div class="meta">{r.dest}</div>
    </button>
  {/each}
</div>
<style>.meta{flex:1}</style>
