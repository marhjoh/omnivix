import { describe, expect, it } from "vitest";
import {
  alignmentAt,
  alignmentShown,
  contentFit,
  contentPositionFromSettings,
  isDefaultContentPosition,
} from "./contentPosition";
import { BANNER_CREDIT_ATTRIBUTE, BANNER_LOGO_ATTRIBUTE } from "./placement";
import { templateRegistry } from "@/src/templates/registry";

const base = templateRegistry["quote"].initialSettings;

describe("contentPositionFromSettings", () => {
  it("follows the alignment, centered vertically, until the content is moved", () => {
    expect(contentPositionFromSettings({ ...base, alignment: "center" })).toEqual({ x: 50, y: 50 });
    expect(contentPositionFromSettings({ ...base, alignment: "left" })).toEqual({ x: 0, y: 50 });
    expect(contentPositionFromSettings({ ...base, alignment: "right" })).toEqual({ x: 100, y: 50 });
  });

  it("uses a moved position", () => {
    expect(
      contentPositionFromSettings({
        ...base,
        alignment: "left",
        contentPosition: { x: 30, y: 10 },
      }),
    ).toEqual({ x: 30, y: 10 });
  });
});

describe("contentFit", () => {
  const shown = {
    ...base,
    logoImage: "https://example.com/logo.svg",
    creditStyle: "chip",
  } as const;

  it("avoids the logo and the credit when they're shown", () => {
    expect(contentFit(shown).avoid).toEqual([BANNER_LOGO_ATTRIBUTE, BANNER_CREDIT_ATTRIBUTE]);
    expect(contentFit({ ...base, logoImage: "", creditStyle: "none" }).avoid).toEqual([]);
  });

  it("leaves what someone dragged where they put it", () => {
    const moved = { x: 30, y: 10 };
    expect(contentFit({ ...shown, contentPosition: moved }).avoid).toEqual([]);
    expect(contentFit({ ...shown, logoPosition: moved }).avoid).toEqual([BANNER_CREDIT_ATTRIBUTE]);
    expect(contentFit({ ...shown, creditPosition: moved }).avoid).toEqual([BANNER_LOGO_ATTRIBUTE]);
  });
});

describe("alignmentAt", () => {
  it("names the left, the center and the right, and nothing between", () => {
    expect(alignmentAt(0)).toBe("left");
    expect(alignmentAt(50)).toBe("center");
    expect(alignmentAt(100)).toBe("right");
    expect(alignmentAt(37)).toBeUndefined();
  });
});

describe("alignmentShown", () => {
  it("names only the three spots, centered vertically", () => {
    expect(alignmentShown({ x: 0, y: 50 })).toBe("left");
    expect(alignmentShown({ x: 100, y: 50 })).toBe("right");
    expect(alignmentShown({ x: 0, y: 0 })).toBeUndefined();
    expect(alignmentShown({ x: 37, y: 50 })).toBeUndefined();
  });
});

describe("isDefaultContentPosition", () => {
  it("is true at the alignment, centered vertically", () => {
    const right = { ...base, alignment: "right" } as const;
    expect(isDefaultContentPosition(right)).toBe(true);
    expect(isDefaultContentPosition({ ...right, contentPosition: { x: 100, y: 50 } })).toBe(true);
    expect(isDefaultContentPosition({ ...right, contentPosition: { x: 100, y: 0 } })).toBe(false);
    expect(
      isDefaultContentPosition({ ...base, alignment: "left", contentPosition: { x: 30, y: 50 } }),
    ).toBe(false);
  });
});
