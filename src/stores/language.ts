import { writable, derived } from "svelte/store";
import i18n, { changeLanguage as i18nChange, getLanguage, t as i18nT } from "../i18n";

export const language = writable<"zh" | "en">(getLanguage());

i18n.on("languageChanged", (lng) => {
  language.set(lng?.startsWith("en") ? "en" : "zh");
});

export async function setLanguage(lang: "zh" | "en") {
  await i18nChange(lang);
  language.set(lang);
}

export const t = derived(language, () => {
  return (key: string, options?: Record<string, unknown>) => i18nT(key, options);
});
