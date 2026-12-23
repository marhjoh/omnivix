import { describe, expect, it } from "vitest";
import { colorValue, isTextColor, PALETTE } from "./textColors";

/** WCAG contrast ratio between two hex colors. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("colors", () => {
  it.each(Object.entries(PALETTE))("%s has 3:1 contrast on light and dark banners", (_, c) => {
    expect(contrast(c.light, "#ffffff")).toBeGreaterThanOrEqual(3);
    expect(contrast(c.dark, "#0d1117")).toBeGreaterThanOrEqual(3);
  });

  it("takes the theme's shade and uses a hex code as is", () => {
    expect(colorValue("green", "light")).toBe(PALETTE.green.light);
    expect(colorValue("green", "dark")).toBe(PALETTE.green.dark);
    expect(colorValue("#FF6600", "light")).toBe("#FF6600");
    expect(colorValue("default", "dark")).toBeUndefined();
  });

  it("accepts named colors and six-digit hex codes only", () => {
    expect(isTextColor("violet")).toBe(true);
    expect(isTextColor("#a1b2c3")).toBe(true);
    expect(isTextColor("#abc")).toBe(false);
    expect(isTextColor("purple")).toBe(false);
  });
});
