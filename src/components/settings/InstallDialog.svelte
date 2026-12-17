<script lang="ts">
  import { t } from "../../stores/language";

  let { open = false, onClose = () => {} }: { open?: boolean; onClose?: () => void } = $props();
  let tab = $state<"PWA" | "App">("App");
</script>

{#if open}
  <div class="dialog-backdrop" role="presentation">
    <div class="dialog" role="dialog" aria-modal="true" tabindex="-1">
      <h2>{$t("安裝步驟")}</h2>
      <div class="tabs">
        <button class="tab" class:active={tab === "App"} onclick={() => (tab = "App")}>App</button>
        <button class="tab" class:active={tab === "PWA"} onclick={() => (tab = "PWA")}>PWA</button>
      </div>
      {#if tab === "App"}
        <div class="badges">
          <a href="https://play.google.com/store/apps/details?id=app.hkbus" target="_blank" rel="noreferrer">
            <img src="/img/google-play-badge.png" alt="Install via Google Play" width="180" />
          </a>
          <a href="https://apps.apple.com/hk/app/hkbus-app/id1612184906" target="_blank" rel="noreferrer">
            <img src="/img/app-store.svg" alt="Install via App Store" width="160" />
          </a>
        </div>
      {:else}
        <div class="section">
          <h3>iOS:</h3>
          <p>1. {$t("用 Safari 開")}</p>
          <p>2. {$t("分享")}</p>
          <p>3. {$t("加至主畫面")}</p>
        </div>
        <hr />
        <div class="section">
          <h3>Android:</h3>
          <p>1. {$t("用 Chrome 開")}</p>
          <p>2. {$t("右上選項")}</p>
          <p>3. {$t("加至主畫面")}</p>
        </div>
      {/if}
      <button type="button" class="btn close" onclick={onClose}>{$t("關閉") || "關閉"}</button>
    </div>
  </div>
{/if}

<style>
  .badges { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 16px 0; }
  .section { padding: 8px 0; }
  .close { margin-top: 12px; width: 100%; background: var(--color-bg); padding: 10px; border-radius: 8px; }
</style>
