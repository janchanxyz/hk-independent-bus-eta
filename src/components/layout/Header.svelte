<script lang="ts">
  import { language, t, setLanguage } from "../../stores/language";
  import {
    searchRoute,
    setSearchRoute,
    requestGeolocation,
    geoPermission,
    buzz,
    isSearching,
  } from "../../stores/app";
  import { toggleColorMode, colorMode, resolvedTheme } from "../../stores/theme";
  import { navigate, langPath } from "../../lib/router";
  import { db } from "../../stores/db";
  import InstallDialog from "../settings/InstallDialog.svelte";

  function goHome() {
    buzz();
    navigate(langPath($language));
  }

  function onInput(e: Event) {
    const v = (e.target as HTMLInputElement).value;
    setSearchRoute(v);
    const list = $db.routeList || {};
    if (v.toUpperCase() in list || v in list) {
      (document.activeElement as HTMLElement)?.blur();
      navigate(langPath($language, "route/" + v));
    }
  }

  function onFocus() {
    buzz();
    isSearching.set(true);
    navigate(langPath($language, "board"), true);
  }

  async function toggleLang() {
    const next = $language === "zh" ? "en" : "zh";
    const rest = window.location.pathname.replace(/^\/(zh|en)/, "") || "";
    await setLanguage(next);
    navigate("/" + next + rest, true);
  }

  let installOpen = $state(false);

  function themeIcon() {
    if ($colorMode === "light") return "☀️";
    if ($colorMode === "dark") return "🌙";
    return "◐";
  }
</script>

<header class="header-bar">
  <a class="logo" href={langPath($language)} aria-label="Home" onclick={(e) => { e.preventDefault(); goHome(); }}>
    <span class="logo-img" class:dark={$resolvedTheme === "dark"}></span>
    <h1 class="visually-hidden">{$t("巴士到站預報")}</h1>
  </a>

  <label class="search-wrap" for="searchInput">
    <span class="magnifier" aria-hidden="true">🔍</span>
    <input
      id="searchInput"
      class="search-input"
      type="text"
      value={$searchRoute}
      placeholder={$t("路線")}
      oninput={onInput}
      onfocus={onFocus}
      aria-label={$t("輸入巴士路線號碼搜尋")}
    />
  </label>

  <div class="funcs">
    <button type="button" class="icon-btn" aria-label="relocate" onclick={() => requestGeolocation()}>📍</button>
    <button type="button" class="lang-btn" aria-label="Language button" onclick={toggleLang}>
      {$language === "zh" ? "En" : "繁"}
    </button>
    <button type="button" class="icon-btn" aria-label="color theme button" onclick={() => toggleColorMode()}>{themeIcon()}</button>
    <button type="button" class="icon-btn" aria-label="install" onclick={() => (installOpen = true)}>⬇️</button>
    <a class="icon-btn" href={langPath($language, "settings")} aria-label="settings button" onclick={(e) => { e.preventDefault(); buzz(); navigate(langPath($language, "settings")); }}>⚙️</a>
  </div>
</header>

<InstallDialog open={installOpen} onClose={() => (installOpen = false)} />

<style>
  .header-bar { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 6px 8px; background: var(--color-bg); min-height: 56px; }
  .logo { display: flex; align-items: center; text-decoration: none; }
  .logo-img { width: 32px; height: 32px; display: block; background: url("/img/logo128.png") center/contain no-repeat; }
  .logo-img.dark { background-image: url("/img/dark-32.jpg"); }
  .search-wrap { display: flex; align-items: center; gap: 4px; max-width: 100px; flex: 1; border-bottom: 1px solid var(--color-text); }
  .magnifier { opacity: 0.8; font-size: 0.9rem; }
  .search-input { width: 100%; border: none; background: transparent; text-align: center; color: var(--color-text); outline: none; padding: 4px 0; }
  .funcs { display: flex; align-items: center; opacity: 0.85; }
  .lang-btn { min-width: 40px; border: none; background: transparent; cursor: pointer; font-weight: 900; color: var(--color-text); padding: 8px; border-radius: 20px; }
  .icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border: none; background: transparent; cursor: pointer; text-decoration: none; color: inherit; font-size: 1.1rem; }
</style>
