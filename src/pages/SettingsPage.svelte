<script lang="ts">
  import { t, language } from "../stores/language";
  import { geoPermission, requestGeolocation, analytics } from "../stores/app";
  import { autoRenew, renewDb, db, AppTitle } from "../stores/db";
  import { navigate, langPath } from "../lib/router";
  import InstallDialog from "../components/settings/InstallDialog.svelte";
  import PersonalizeDialog from "../components/settings/PersonalizeDialog.svelte";
  import CollectionOrderList from "../components/settings/CollectionOrderList.svelte";
  import Donations from "../lib/Donations";

  let installOpen = $state(false);
  let personalizeOpen = $state(false);
  let manageOpen = $state(false);
  let snack = $state("");
  let version = "11.2.0-svelte";
  let dbInfo = $derived(($db as any).schemaVersion || ($db as any).versionMd5 || "-");

  function share() {
    const url = location.origin + "/" + $language;
    if (navigator.share) navigator.share({ title: AppTitle, url }).catch(() => {});
    else {
      navigator.clipboard?.writeText(url);
      snack = "已複製";
    }
  }

  function toggleGeo() {
    if ($geoPermission === "granted") {
      geoPermission.set("denied");
      localStorage.setItem("geoPermission", "denied");
    } else requestGeolocation();
  }
</script>

<div class="paper settings">
  <h1 class="visually-hidden">{$t("設定")}</h1>

  <button type="button" class="item" onclick={() => (installOpen = true)}>
    <span class="avatar">⬇️</span>
    <span class="text"><strong>{$t("安裝")}</strong><small>安裝巴士預報 App 到裝置</small></span>
  </button>

  <div class="item static">
    <span class="avatar">🔧</span>
    <span class="text"><strong>{$t("版本")}: {version}</strong><small>Cloudflare Workers / Svelte</small></span>
  </div>

  <button type="button" class="item" onclick={() => renewDb().then(() => (snack = "已更新"))}>
    <span class="avatar">🔄</span>
    <span class="text"><strong>{$t("更新路線資料庫")}</strong><small>{dbInfo}</small></span>
  </button>

  <button type="button" class="item" onclick={toggleGeo}>
    <span class="avatar">{$geoPermission === "granted" ? "📍" : "🚫"}</span>
    <span class="text"><strong>{$t("地理位置定位功能")}</strong><small>{$geoPermission === "granted" ? "開啟" : "關閉"}</small></span>
  </button>

  <button type="button" class="item" onclick={() => autoRenew.update((v) => !v)}>
    <span class="avatar">{$autoRenew ? "🔁" : "⏸️"}</span>
    <span class="text"><strong>{$t("自動更新路線資料")}</strong><small>{$autoRenew ? "開啟" : "關閉"}</small></span>
  </button>

  <button type="button" class="item" onclick={() => (personalizeOpen = true)}>
    <span class="avatar">✨</span>
    <span class="text"><strong>{$t("個性化設定")}</strong><small>日夜模式、時間格式、路線次序等</small></span>
  </button>

  <button type="button" class="item" onclick={() => (manageOpen = !manageOpen)}>
    <span class="avatar">📚</span>
    <span class="text"><strong>{$t("管理收藏")}</strong><small>Home / Work 排序與編輯</small></span>
  </button>
  {#if manageOpen}
    <div class="manage"><CollectionOrderList /></div>
  {/if}

  <button type="button" class="item" onclick={() => navigate(langPath($language, "export"))}>
    <span class="avatar">📤</span>
    <span class="text"><strong>{$t("資料匯出")}</strong></span>
  </button>
  <button type="button" class="item" onclick={() => navigate(langPath($language, "import"))}>
    <span class="avatar">📥</span>
    <span class="text"><strong>{$t("資料匯入")}</strong></span>
  </button>

  <button type="button" class="item" onclick={share}>
    <span class="avatar">🔗</span>
    <span class="text"><strong>{$t("複製應用程式鏈結")}</strong></span>
  </button>

  <a class="item" href="https://apps.apple.com/us/app/hk-bus-eta-watchos/id6475241017" target="_blank" rel="noreferrer">
    <span class="avatar">⌚</span>
    <span class="text"><strong>{$t("智能手錶應用程式")}</strong></span>
  </a>

  <a class="item" href="https://t.me/+T245uB32DeNlNjJl" target="_blank" rel="noreferrer">
    <span class="avatar">✈️</span>
    <span class="text"><strong>{$t("Telegram 交流區")}</strong></span>
  </a>

  <a class="item" href="https://github.com/hkbus/hk-independent-bus-eta/wiki" target="_blank" rel="noreferrer">
    <span class="avatar">❓</span>
    <span class="text"><strong>{$t("協助")} / FAQ</strong></span>
  </a>

  <button type="button" class="item" onclick={() => analytics.update((v) => !v)}>
    <span class="avatar">📊</span>
    <span class="text"><strong>Google Analytics</strong><small>{$analytics ? "ON" : "OFF"}</small></span>
  </button>

  <a class="item" href="https://www.patreon.com/hkbus" target="_blank" rel="noreferrer">
    <span class="avatar">💝</span>
    <span class="text"><strong>{$t("捐款支持")}</strong></span>
  </a>

  {#each Donations.slice(0, 3) as d}
    <a class="item" href={typeof d.url === "string" ? d.url : d.url[$language]} target="_blank" rel="noreferrer">
      <span class="avatar">📰</span>
      <span class="text"><strong>{typeof d.description === "string" ? d.description : d.description[$language]}</strong></span>
    </a>
  {/each}

  <a class="item" href="https://github.com/hkbus/hk-independent-bus-eta/" target="_blank" rel="noreferrer">
    <span class="avatar">💻</span>
    <span class="text"><strong>{$t("Source code")}</strong></span>
  </a>

  <a class="item" href="https://api.portal.hkmapservice.gov.hk/disclaimer" target="_blank" rel="noreferrer">
    <span class="avatar">🗺️</span>
    <span class="text"><strong>{$t("地圖資源")}</strong><small>Lands Department</small></span>
  </a>

  <button type="button" class="item" onclick={() => navigate(langPath($language, "privacy"))}>
    <span class="avatar">🔏</span>
    <span class="text"><strong>{$t("隱私權聲明")}</strong></span>
  </button>
  <button type="button" class="item" onclick={() => navigate(langPath($language, "terms"))}>
    <span class="avatar">⚖️</span>
    <span class="text"><strong>{$t("條款")}</strong></span>
  </button>
</div>

{#if snack}<div class="snack">{snack}</div>{/if}
<InstallDialog open={installOpen} onClose={() => (installOpen = false)} />
<PersonalizeDialog open={personalizeOpen} onClose={() => (personalizeOpen = false)} />

<style>
  .settings { overflow: auto; background: var(--color-bg-paper); }
  .item {
    display: flex; gap: 12px; align-items: center; width: 100%;
    padding: 12px 16px; border: none; border-bottom: 1px solid var(--color-bg-contrast);
    background: transparent; text-align: left; color: inherit; font: inherit; cursor: pointer; text-decoration: none;
  }
  .item.static { cursor: default; }
  .avatar {
    width: 40px; height: 40px; border-radius: 50%; background: var(--color-bg);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .text { display: flex; flex-direction: column; gap: 2px; }
  .text small { color: var(--color-text-secondary); font-size: 0.8rem; }
  .manage { border-bottom: 1px solid var(--color-bg-contrast); background: var(--color-bg); }
  .snack {
    position: fixed; bottom: 72px; left: 50%; transform: translateX(-50%);
    background: #333; color: #fff; padding: 8px 16px; border-radius: 8px; z-index: 1500;
  }
</style>
