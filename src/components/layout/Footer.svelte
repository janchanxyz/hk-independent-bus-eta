<script lang="ts">
  import { language, t } from "../../stores/language";
  import { navigate, langPath } from "../../lib/router";
  import { buzz } from "../../stores/app";

  let path = $state(window.location.pathname);
  $effect(() => {
    const sync = () => (path = window.location.pathname);
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  });

  // React order: 首頁, 車站, 搜尋(board), 規劃(search), 通告, Heart
  const items = [
    { rest: "", icon: "home", labelKey: "首頁" },
    { rest: "stops", icon: "flag", labelKey: "車站" },
    { rest: "board", icon: "search", labelKey: "搜尋" },
    { rest: "search", icon: "near", labelKey: "規劃" },
    { rest: "notice", icon: "news", labelKey: "通告" },
  ];

  function active(rest: string) {
    const base = "/" + $language;
    if (!rest) return path === base || path === base + "/";
    return path.includes("/" + rest);
  }

  function go(rest: string) {
    buzz();
    navigate(langPath($language, rest));
  }
</script>

<nav class="footer-nav" aria-label="Main">
  {#each items as item}
    <button
      type="button"
      class:active={active(item.rest)}
      onclick={() => go(item.rest)}
    >
      <span class="icon">
        {#if item.icon === "home"}🏠
        {:else if item.icon === "flag"}🚩
        {:else if item.icon === "search"}🔍
        {:else if item.icon === "near"}📍
        {:else}📰{/if}
      </span>
      <span>{$t(item.labelKey)}</span>
    </button>
  {/each}
</nav>

<style>
  .footer-nav {
    display: flex;
    background: var(--color-bg);
    border-top: 1px solid var(--color-bg-contrast);
    padding-bottom: var(--safe-area-bottom);
  }
  .footer-nav button {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 6px 0;
    font-size: 0.875rem;
    min-width: 0;
    width: 20%;
    color: var(--color-text-secondary);
    border: none;
    background: transparent;
    cursor: pointer;
  }
  .footer-nav button.active {
    color: var(--color-primary);
  }
  .icon {
    position: relative;
    font-size: 1.35rem;
    line-height: 1;
    filter: none;
    opacity: 1;
  }
</style>
