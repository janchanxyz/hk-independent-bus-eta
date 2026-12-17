import { writable, derived, get } from "svelte/store";
import type { ColorMode } from "../data";

function readColorMode(): ColorMode {
  const v = localStorage.getItem("colorMode");
  if (v === "light" || v === "dark" || v === "system") return v;
  return "system";
}

export const colorMode = writable<ColorMode>(readColorMode());
export const fontSize = writable<number>(
  Number(localStorage.getItem("fontSize") || "16") || 16
);

export const resolvedTheme = derived(colorMode, ($mode) => {
  if ($mode === "system") {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark" as const;
    }
    return "light" as const;
  }
  return $mode;
});

export function applyTheme(theme: "light" | "dark", size: number) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.setProperty("--font-size", size + "px");
}

colorMode.subscribe((m) => localStorage.setItem("colorMode", m));
fontSize.subscribe((s) => {
  localStorage.setItem("fontSize", String(s));
  applyTheme(get(resolvedTheme), s);
});
resolvedTheme.subscribe((t) => applyTheme(t, get(fontSize)));

export function toggleColorMode() {
  colorMode.update((m) => {
    if (m === "light") return "dark";
    if (m === "dark") return "system";
    return "light";
  });
}
