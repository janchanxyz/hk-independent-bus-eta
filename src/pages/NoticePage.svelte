<script lang="ts">
  import { language } from "../stores/language";
  import {
    fetchSpecialTrafficNews,
    linkifyMarkdown,
    type SpecialTrafficNotice,
  } from "../lib/specialTrafficNews";

  let notices = $state<SpecialTrafficNotice[]>([]);
  let error = $state("");
  let loading = $state(true);

  $effect(() => {
    $language;
    loading = true;
    fetchSpecialTrafficNews()
      .then((n) => {
        notices = n;
        error = "";
      })
      .catch((e) => {
        error = String(e);
      })
      .finally(() => {
        loading = false;
      });
  });
</script>

<div class="paper page">
  {#if loading}<p>…</p>{/if}
  {#if error}<p class="err">{error}</p>{/if}
  {#each notices as n, i}
    {#if i === 0 || n.ReferenceDate !== notices[i - 1].ReferenceDate}
      <div class="date">{n.ReferenceDate}</div>
    {/if}
    <article class="card">
      {@html linkifyMarkdown($language === "en" ? n.EngText : n.ChinText)}
    </article>
  {:else}
    {#if !loading}<p>未有通告</p>{/if}
  {/each}
</div>

<style>
  .page {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 8px;
    overflow: auto;
    background: #fedb00;
  }
  :global([data-theme='dark']) .page,
  :global(.theme-dark) .page {
    background: #5c4b00;
  }
  .date {
    align-self: flex-end;
    font-size: 0.85rem;
    color: var(--color-text-secondary);
  }
  .card {
    background: var(--color-bg-paper);
    border-radius: 4px;
    padding: 16px;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22);
    word-break: break-word;
    line-height: 1.5;
  }
  .card :global(a) { color: var(--color-warning); }
  .err { color: #d32f2f; }
</style>
