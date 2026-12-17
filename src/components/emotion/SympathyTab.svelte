<script lang="ts">
  import { t } from "../../stores/language";
</script>

<div class="box">
  <p>{$t("Sympathy") === "Sympathy" ? "同理心" : $t("Sympathy")}</p>
  <p>願每一位在路上的你，都被溫柔對待。</p>
  <p><a href="https://www.patreon.com/hkbus" target="_blank" rel="noreferrer">Patreon</a></p>
</div>

<style>
  .box { padding: 24px; text-align: center; line-height: 1.6; }
</style>
