<script lang="ts">
  import { onMount } from "svelte";
  import { language, t } from "../../stores/language";
  import { fetchHkbusNotices, type HkbusNotice } from "../../lib/hkbusNotices";

  let notices = $state<HkbusNotice[]>([]);
  let viewIdx = $state(0);
  let closed = $state<string[]>(
    JSON.parse(localStorage.getItem("closeNoticeIds") ?? "[]")
  );

  onMount(async () => {
    try {
      notices = (await fetchHkbusNotices(closed)).filter((n) => n.isShown);
    } catch {
      notices = [];
    }
  });

  function closeCurrent() {
    const n = notices[viewIdx];
    if (!n) return;
    if (n.probability === undefined) {
      closed = [...closed, n.id];
      localStorage.setItem("closeNoticeIds", JSON.stringify(closed));
    }
    notices = notices.filter((_, i) => i !== viewIdx);
    viewIdx = Math.max(0, viewIdx - 1);
  }

  function openLink() {
    const n = notices[viewIdx];
    if (!n) return;
    window.open(n.link[$language] || n.url, "_blank");
  }
</script>

{#if notices.length}
  {@const n = notices[viewIdx]}
  <div class="card">
    <div class="top">
      <span class="ico">{n.icon === "warning" ? "⚠️" : "ℹ️"}</span>
      <button type="button" class="close" aria-label="close" onclick={closeCurrent}>✕</button>
    </div>
    <button type="button" class="body" onclick={openLink}>
      {#each n.content[$language] || n.content.zh as line}
        <div>{line}</div>
      {/each}
    </button>
    {#if notices.length > 1}
      <div class="dots">
        {#each notices as _, i}
          <button type="button" class:active={i === viewIdx} onclick={() => (viewIdx = i)} aria-label={"notice " + (i + 1)}></button>
        {/each}
      </div>
    {/if}
  </div>
{/if}

<style>
  .card {
    margin: 8px;
    padding: 8px 10px;
    border: 1px solid var(--color-text);
    border-radius: 8px;
    background: var(--color-bg-paper);
  }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .close { border: none; background: transparent; cursor: pointer; font-size: 1rem; }
  .body {
    display: block; width: 100%; text-align: left; border: none; background: transparent;
    cursor: pointer; color: inherit; padding: 4px 0; font: inherit; line-height: 1.4;
  }
  .dots { display: flex; gap: 6px; justify-content: center; margin-top: 4px; }
  .dots button {
    width: 8px; height: 8px; border-radius: 50%; border: none; background: #ccc; padding: 0; cursor: pointer;
  }
  .dots button.active { background: var(--color-primary); }
</style>
