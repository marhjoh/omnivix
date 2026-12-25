import { describe, expect, it } from "vitest";
import { fullScreenFit, previewScale } from "./previewScale";

const linkedin = { width: 1584, height: 396 };

describe("previewScale", () => {
  it("never upscales", () => {
    expect(previewScale({ width: 4000, height: 2000 }, linkedin)).toBe(1);
  });

  it("returns 0 for a collapsed area", () => {
    expect(previewScale({ width: 0, height: 300 }, linkedin)).toBe(0);
  });
});

describe("fullScreenFit", () => {
  const upright = { width: 358, height: 812 };
  const sideways = { width: 812, height: 358 };

  it("turns a wide banner on an upright screen to use the long side", () => {
    expect(fullScreenFit(upright, linkedin, 52)).toEqual({
      turned: true,
      scale: 812 / 1584,
      padding: null,
    });
  });

  it("keeps the banner upright on a screen held sideways", () => {
    expect(fullScreenFit(sideways, linkedin, 52)).toEqual({
      turned: false,
      scale: 812 / 1584,
      padding: null,
    });
  });

  it("keeps a banner that fills the screen clear of the corner", () => {
    const card = { width: 1500, height: 600 };
    expect(fullScreenFit(upright, card, 52)).toEqual({
      turned: true,
      scale: 306 / 600,
      padding: "paddingRight",
    });
    expect(fullScreenFit(sideways, card, 52)).toEqual({
      turned: false,
      scale: 306 / 600,
      padding: "paddingTop",
    });
  });
});
