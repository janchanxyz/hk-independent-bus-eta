<script lang="ts">
  import { language, t } from "../../stores/language";
  import { db } from "../../stores/db";
  import { tick } from "svelte";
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
  let inputEl: HTMLInputElement;
  let menuEl = $state<HTMLUListElement | null>(null);
  let menuStyle = $state("");

  /** Move the suggestion list to <body> and position it with position:fixed so
   * it is not clipped by the page's overflow:hidden containers, and keep it
   * inside the area above the bottom tab bar (shrinking / opening upward). */
  function portal(node: HTMLElement) {
    document.body.appendChild(node);
    menuEl = node as HTMLUListElement;
    place();
    return {
      destroy() {
        node.remove();
        if (menuEl === node) menuEl = null;
      },
    };
  }

  function place() {
    if (!menuEl || !inputEl) return;
    const r = inputEl.getBoundingClientRect();
    const vv = window.visualViewport;
    const viewTop = vv ? vv.offsetTop : 0;
    const viewBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
    const footer = document.querySelector("nav.footer-nav");
    const footerTop = footer ? footer.getBoundingClientRect().top : viewBottom;
    const header = document.querySelector("header.header-bar");
    const headerBottom = header ? header.getBoundingClientRect().bottom : viewTop;
    const gap = 4;
    const bottomLimit = Math.min(footerTop, viewBottom) - gap;
    const topLimit = Math.max(headerBottom, viewTop) + gap;
    const below = bottomLimit - r.bottom;
    const above = r.top - topLimit;
    const desired = Math.min(menuEl.scrollHeight || 220, 320);
    let css = `left:${Math.round(r.left)}px;width:${Math.round(r.width)}px;`;
    if (below >= Math.min(desired, 180) || below >= above) {
      const h = Math.max(Math.min(desired, below), 44);
      css += `top:${Math.round(r.bottom)}px;max-height:${Math.round(h)}px;`;
    } else {
      const h = Math.max(Math.min(desired, above), 44);
      css += `bottom:${Math.round(window.innerHeight - r.top)}px;max-height:${Math.round(h)}px;`;
    }
    menuStyle = css;
  }

  $effect(() => {
    // Re-place when options change or the viewport (keyboard) resizes.
    void options.length;
    void open;
    if (!open) return;
    tick().then(place);
    const onMove = () => place();
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    window.visualViewport?.addEventListener("resize", onMove);
    window.visualViewport?.addEventListener("scroll", onMove);
    return () => {
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
      window.visualViewport?.removeEventListener("resize", onMove);
      window.visualViewport?.removeEventListener("scroll", onMove);
    };
  });

  $effect(() => {
    // Only mirror a selected value into the input. Do not clear while the user is typing.
    if (value?.label != null) query = value.label;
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
    onChange({
      label: a.label,
      location: { lat: a.location.lat, lng: a.location.lng },
    });
  }

  function clear() {
    query = "";
    options = [];
    open = false;
    onChange(null);
  }
</script>

<div class="addr">
  <input
    type="text"
    bind:this={inputEl}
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
    <ul class="menu" role="listbox" use:portal style={menuStyle}>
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
    position: fixed; z-index: 1200; margin: 0; padding: 0;
    list-style: none; background: var(--color-bg-paper); max-height: 320px; overflow: auto;
    -webkit-overflow-scrolling: touch; overscroll-behavior: contain;
    border-radius: 0 0 6px 6px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.18);
  }
  .menu button {
    width: 100%; text-align: left; border: none; background: transparent;
    padding: 10px 12px; color: inherit; cursor: pointer; font: inherit;
  }
  .menu button:hover { background: var(--color-bg); }
</style>
