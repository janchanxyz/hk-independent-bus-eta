import { describe, expect, it } from "vitest";
import { resolveMapLabelUrl } from "./mapLabelUrl";

describe("resolveMapLabelUrl", () => {
  it("substitutes lang for zh/en", () => {
    const tmpl = "https://example/{lang}/{z}/{x}/{y}.png";
    expect(resolveMapLabelUrl(tmpl, "zh")).toContain("/tc/");
    expect(resolveMapLabelUrl(tmpl, "en")).toContain("/en/");
  });

  it("returns undefined when unset", () => {
    expect(resolveMapLabelUrl(undefined, "zh")).toBeUndefined();
  });
});
