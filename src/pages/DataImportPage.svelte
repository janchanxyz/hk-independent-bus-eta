<script lang="ts">
  import { t } from "../stores/language";
  import type { RouteParams } from "../lib/router";
  import { applyImportPayload, decodeImportParam } from "../lib/importExport";

  let { params = {} }: { params?: RouteParams } = $props();
  let status = $state("");

  function importData() {
    try {
      if (!params.data) {
        status = "No data";
        return;
      }
      const obj = decodeImportParam(params.data);
      const applied = applyImportPayload(obj);
      status = "OK: " + applied.join(", ");
      setTimeout(() => location.reload(), 500);
    } catch (e) {
      status = String(e);
    }
  }
</script>

<div class="paper" style="padding:16px">
  <h1>{$t("匯入") || "匯入"}</h1>
  <p>確認後會寫入本機設定（常用／車站／收藏／心情）。</p>
  <button type="button" class="btn" onclick={importData}>{$t("確認匯入") || "確認匯入"}</button>
  <p>{status}</p>
</div>
