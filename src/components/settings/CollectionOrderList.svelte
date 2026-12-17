<script lang="ts">
  import { collections, reorderCollectionList, addNewCollection, removeCollection, updateCollectionName } from "../../stores/collection";
  import { t } from "../../stores/language";
  import { buzz } from "../../stores/app";

  let mode = $state<"order" | "edit">("order");
  let dragFrom = $state<number | null>(null);

  function onDragStart(i: number, e: DragEvent) {
    if (mode !== "order") {
      e.preventDefault();
      return;
    }
    dragFrom = i;
    e.dataTransfer?.setData("text/plain", String(i));
  }

  function onDrop(to: number, e: DragEvent) {
    e.preventDefault();
    const from = dragFrom ?? Number(e.dataTransfer?.getData("text/plain"));
    if (Number.isFinite(from) && from !== to) {
      buzz();
      reorderCollectionList(from, to);
    }
    dragFrom = null;
  }
</script>

<div class="toolbar">
  <button type="button" class="btn" class:active={mode === "order"} onclick={() => (mode = "order")}>{$t("排序") || "排序"}</button>
  <button type="button" class="btn" class:active={mode === "edit"} onclick={() => (mode = "edit")}>{$t("編輯") || "編輯"}</button>
  <button type="button" class="btn" onclick={() => { buzz(); addNewCollection(); }}>{$t("新增") || "新增"}</button>
</div>

<ul class="list">
  {#each $collections as col, i}
    <li
      class="item"
      draggable={mode === "order"}
      ondragstart={(e) => onDragStart(i, e)}
      ondragover={(e) => e.preventDefault()}
      ondrop={(e) => onDrop(i, e)}
    >
      {#if mode === "order"}
        <span class="handle" aria-hidden="true">⠿</span>
        <span class="name">{col.name}</span>
        <span class="count">{col.list.length}</span>
      {:else}
        <input
          class="name-input"
          value={col.name}
          onchange={(e) => updateCollectionName(i, (e.currentTarget as HTMLInputElement).value)}
          aria-label={$t("名稱") || "名稱"}
        />
        <button type="button" class="del" onclick={() => removeCollection(i)}>{$t("移除")}</button>
      {/if}
    </li>
  {/each}
</ul>

<style>
  .toolbar { display: flex; gap: 8px; padding: 8px 12px; }
  .btn { border: 1px solid var(--color-bg-contrast); background: var(--color-bg-paper); border-radius: 16px; padding: 6px 12px; cursor: pointer; color: inherit; }
  .btn.active { background: var(--color-primary); color: #fff; border-color: transparent; }
  .list { list-style: none; margin: 0; padding: 0; }
  .item { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--color-bg-contrast); background: var(--color-bg-paper); }
  .handle { cursor: grab; opacity: 0.6; }
  .name { flex: 1; font-weight: 600; }
  .count { color: var(--color-text-secondary); font-size: 0.85rem; }
  .name-input { flex: 1; padding: 6px 8px; border: 1px solid var(--color-bg-contrast); border-radius: 6px; background: var(--color-bg); color: inherit; }
  .del { border: none; background: transparent; color: #d32f2f; cursor: pointer; }
</style>
