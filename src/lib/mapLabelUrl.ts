/** Substitute {lang} in Lands Department label tile URL. */
export function resolveMapLabelUrl(
  template: string | undefined,
  language: "zh" | "en"
): string | undefined {
  if (!template) return undefined;
  const lang = language === "en" ? "en" : "tc";
  return template.replaceAll("{lang}", lang);
}
