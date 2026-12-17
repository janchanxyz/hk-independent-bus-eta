<script lang="ts">
  import { language, t } from "../../stores/language";
  import { navigate, langPath } from "../../lib/router";

  let { tab = "check-in" }: { tab?: string } = $props();
  const items = [
    { id: "check-in", label: "心情報到" },
    { id: "chart", label: "心電圖" },
    { id: "sympathy", label: "同感心" },
  ];
</script>

<div class="tabs" role="tablist">
  {#each items as item}
    <button
      type="button"
      class="tab"
      class:active={(tab || 'check-in') === item.id}
      onclick={() => navigate(langPath($language, 'emotion/' + item.id))}
    >{$t(item.label)}</button>
  {/each}
</div>
