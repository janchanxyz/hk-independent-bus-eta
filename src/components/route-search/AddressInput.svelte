<script lang="ts">
  import { language, t } from "../../stores/language";
  import { db } from "../../stores/db";
  import {
    loadAddressFromGeodata,
    matchStops,
    type Address,
  } from "../../lib/geocode";

  let {
    placeholder = "",
    value = null,
    onChange,
  }: {
    placeholder?: string;
    value?: Address | null;
    onChange: (v: Address | null) => void;
  } = $props();

  let query = $state("");
  let open = $state(false);
  let options = $state<Address[]>([]);
  let abort: AbortController | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  $effect(() => {
    query = value?.label || "";
  });

  function schedule(q: string) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => load(q), 200);
  }

  async function load(q: string) {
    if (!q) {
      options = [];
      return;
    }
    const stops = matchStops(q, $db.stopList || {}, $language, $t("車站"));
    abort?.abort();
    abort = new AbortController();
    try {
      const geo = await loadAddressFromGeodata(q, abort.signal);
      const extras = geo.map((s) => ({
        label: [s.name[$language], s.address[$language]].filter(Boolean).join(" - "),
        location: { lat: s.lat, lng: s.lng },
      }));
      options = stops.concat(extras).slice(0, 20);
    } catch {
      options = stops;
    }
  }

  function pick(a: Address) {
    query = a.label;
    open = false;
    onChange(a);
  }

  function clear() {
    query = "";
    options = [];
    onChange(null);
  }
</script>

<div class="addr">
  <input
    type="text"
    {placeholder}
    aria-label={placeholder}
    bind:value={query}
    oninput={() => {
      open = true;
      schedule(query);
    }}
    onfocus={() => {
      open = true;
      if (query) schedule(query);
    }}
  />
  {#if query}
    <button type="button" class="clear" aria-label="clear" onclick={clear}>×</button>
  {/if}
  {#if open && options.length}
    <ul class="menu" role="listbox">
      {#each options as opt}
        <li>
          <button type="button" onclick={() => pick(opt)}>{opt.label}</button>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .addr { position: relative; width: 100%; }
  input {
    width: 100%; border: none; border-bottom: 1px solid hsl(0, 0%, 80%);
    background: transparent; color: var(--color-text); padding: 10px 28px 10px 8px;
    font: inherit;
  }
  .clear {
    position: absolute; right: 4px; top: 8px; border: none; background: transparent;
    color: var(--color-text-secondary); cursor: pointer; font-size: 1.2rem;
  }
  .menu {
    position: absolute; z-index: 20; left: 0; right: 0; margin: 0; padding: 0;
    list-style: none; background: var(--color-bg-paper); max-height: 220px; overflow: auto;
    box-shadow: 0 4px 12px rgba(0,0,0,0.18);
  }
  .menu button {
    width: 100%; text-align: left; border: none; background: transparent;
    padding: 10px 12px; color: inherit; cursor: pointer; font: inherit;
  }
  .menu button:hover { background: var(--color-bg); }
</style>
