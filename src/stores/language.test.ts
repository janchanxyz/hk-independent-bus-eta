import { describe, it, expect, beforeEach } from "vitest";
import { get } from "svelte/store";
import { language, setLanguage, t } from "./language";
import i18n from "../i18n";

describe("language store", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("zh");
    language.set("zh");
  });

  it("switches language and persists", async () => {
    await setLanguage("en");
    expect(get(language)).toBe("en");
    expect(localStorage.getItem("lang")).toBe("en");
    await setLanguage("zh");
    expect(get(language)).toBe("zh");
  });

  it("translates known keys", () => {
    const translate = get(t);
    // keys exist in translation.js
    expect(typeof translate("設定")).toBe("string");
  });
});
