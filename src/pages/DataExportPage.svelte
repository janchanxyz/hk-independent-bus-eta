<script lang="ts">
  import { t, language } from "../stores/language";
  import { langPath } from "../lib/router";
  import { buildExportPayload } from "../lib/importExport";

  const payload = buildExportPayload();
  const encoded = encodeURIComponent(JSON.stringify(payload));
  let copied = $state(false);

  function copy() {
    const url = location.origin + langPath($language, "import/" + encoded);
    navigator.clipboard?.writeText(url);
    copied = true;
  }
</script>

<div class="paper" style="padding:16px;overflow:auto">
  <h1>{$t("匯出") || "匯出"}</h1>
  <p>將常用路線、車站、收藏與心情記錄匯出為連結。</p>
  <button type="button" class="btn" onclick={copy}>{copied ? "已複製" : ($t("複製連結") || "複製連結")}</button>
  <textarea readonly style="width:100%;height:200px;margin-top:12px">{JSON.stringify(payload, null, 2)}</textarea>
</div>
