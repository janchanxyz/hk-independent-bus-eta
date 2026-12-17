<script lang="ts">
  import { db } from "../../stores/db";
  import { language, t } from "../../stores/language";
  import { officialRouteSites } from "../../lib/officialRouteUrl";

  let { routeId }: { routeId: string } = $props();
  let entry = $derived($db.routeList?.[routeId]);
  let sites = $derived(entry ? officialRouteSites(entry, $language) : []);
</script>

<div class="sites">
  {#each sites as s}
    {#if s.url}
      <a class="btn" href={s.url} target="_blank" rel="noreferrer">{$t(s.co)} ↗</a>
    {/if}
  {/each}
</div>

<style>
  .sites { display: flex; flex-wrap: wrap; gap: 8px; }
  .btn {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 4px 10px; border: 1px solid var(--color-primary); border-radius: 6px;
    color: var(--color-primary); text-decoration: none; font-size: 0.85rem;
  }
</style>
