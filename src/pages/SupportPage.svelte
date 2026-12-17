<script lang="ts">
  import { t, language } from "../stores/language";
  import Donations from "../lib/Donations";
</script>

<div class="paper" style="overflow:auto">
  <h1 style="padding:12px 16px;margin:0">{$t("支援")}</h1>
  <a class="row" href="https://t.me/+T245uB32DeNlNjJl" target="_blank" rel="noreferrer">
    <span class="ico">✈️</span>
    <span><strong>{$t("Telegram 交流區")}</strong><br/><small>https://t.me/+T245uB32DeNlNjJl</small></span>
  </a>
  <a class="row" href="mailto:info@hkbus.app">
    <span class="ico">✉️</span>
    <span><strong>{$t("Email")}</strong><br/><small>info@hkbus.app</small></span>
  </a>
  <a class="row" href="https://instagram.com/hkbus.app" target="_blank" rel="noreferrer">
    <span class="ico">📷</span>
    <span><strong>Instagram</strong><br/><small>@hkbus.app</small></span>
  </a>
  <a class="row" href="https://twitter.com/hkbusApp" target="_blank" rel="noreferrer">
    <span class="ico">🐦</span>
    <span><strong>Twitter</strong><br/><small>@hkbusApp</small></span>
  </a>
  <h2 style="padding:12px 16px;margin:0;font-size:1rem">{$t("捐款") || "支持新聞自由"}</h2>
  {#each Donations as d}
    <a class="row" href={typeof d.url === "string" ? d.url : d.url[$language]} target="_blank" rel="noreferrer">
      <span>{typeof d.description === "string" ? d.description : d.description[$language]}</span>
    </a>
  {/each}
  <a class="row" href="https://www.patreon.com/hkbus" target="_blank" rel="noreferrer">Patreon</a>
</div>
<style>
  .row { display: flex; gap: 12px; align-items: center; padding: 14px 16px; border-bottom: 1px solid var(--color-bg-contrast); text-decoration: none; color: inherit; }
  .ico { font-size: 1.4rem; }
</style>
