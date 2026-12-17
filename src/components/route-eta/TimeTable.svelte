<script lang="ts">
  import { db, isTodayHoliday } from "../../stores/db";
  import { t } from "../../stores/language";
  import { buildFreqGroups } from "../../lib/timetableSchedule";
  import RouteOfficialUrlBtn from "./RouteOfficialUrlBtn.svelte";

  let { routeId }: { routeId: string } = $props();
  let route = $derived($db.routeList?.[routeId]);
  let groups = $derived(buildFreqGroups(route?.freq as any, $isTodayHoliday));
</script>

<div class="tt">
  <div class="list">
    {#each groups as g}
      <section class="group">
        <h3>{$t(g.labelKey)}</h3>
        {#each g.slots as slot}
          <div class="row" class:hi={slot.highlight}>
            <span>{slot.start}{slot.end ? " - " + slot.end : ""}</span>
            {#if slot.intervalMin != null}
              <span>{slot.intervalMin}{$t("分鐘")}</span>
            {/if}
          </div>
        {/each}
      </section>
    {:else}
      <p class="empty">{$t("未有班次資料")}</p>
    {/each}
  </div>
  <hr />
  <RouteOfficialUrlBtn {routeId} />
</div>

<style>
  .tt { display: flex; flex-direction: column; flex: 1; overflow: hidden; padding-bottom: env(safe-area-inset-bottom); }
  .list { flex: 1; overflow: auto; }
  .group { margin-bottom: 12px; }
  .group h3 { margin: 0 0 6px; font-size: 1rem; }
  .row { display: flex; justify-content: space-between; width: 80%; padding: 2px 0; }
  .row.hi { color: var(--color-primary); border-bottom: 1px solid var(--color-primary); }
  .empty { color: var(--color-text-secondary); }
  hr { width: 80%; margin: 12px 0; border: none; border-top: 1px solid var(--color-bg-contrast); }
</style>
