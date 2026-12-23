import { describe, expect, it } from "vitest";
import { fontStyleOptions, fontStyleShown } from "./fonts";

describe("fontStyleOptions and fontStyleShown", () => {
  it("offers only upright styles for a font without an italic", () => {
    expect(fontStyleOptions("inter").map((o) => o.value)).toContain("bold-italic");
    expect(fontStyleOptions("fira-code").map((o) => o.value)).toEqual([
      "regular",
      "semibold",
      "bold",
    ]);
    expect(fontStyleShown("fira-code", "italic")).toBe("regular");
    expect(fontStyleShown("fira-code", "semibold-italic")).toBe("semibold");
    expect(fontStyleShown("fraunces", "semibold-italic")).toBe("semibold-italic");
  });
});
