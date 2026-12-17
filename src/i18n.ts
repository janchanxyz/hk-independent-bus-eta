import i18n from "i18next";
import resources from "./i18n/translation";

const getSavedLang = (): "zh" | "en" | undefined => {
  const savedLang = localStorage.getItem("lang");
  if (savedLang === "zh" || savedLang === "en") return savedLang;
  return undefined;
};

const DEFAULT_LANG =
  getSavedLang() ??
  (typeof window !== "undefined" && window.location.pathname.slice(1, 3) === "en"
    ? "en"
    : "zh");

i18n.init({
  resources,
  supportedLngs: ["en", "zh"],
  lowerCaseLng: true,
  lng: DEFAULT_LANG,
  nsSeparator: false,
  keySeparator: false,
  debug: false,
  interpolation: { escapeValue: false },
});

export default i18n;

export function t(key: string, options?: Record<string, unknown>): string {
  return i18n.t(key, options) as string;
}

export function getLanguage(): "zh" | "en" {
  return i18n.language?.startsWith("en") ? "en" : "zh";
}

export async function changeLanguage(lang: "zh" | "en") {
  localStorage.setItem("lang", lang);
  await i18n.changeLanguage(lang);
  document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
}
