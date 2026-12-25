import { describe, expect, it } from "vitest";
import { BANNER_FORMATS, type Rect } from "@/src/banner/formats";
import { contentBox, fitScale, placeContent } from "./fit";

describe("contentBox", () => {
  it("insets every side by a share of the banner height", () => {
    expect(contentBox({ width: 1500, height: 500 })).toEqual({
      left: 40,
      top: 40,
      width: 1420,
      height: 420,
    });
  });

  it("is inside Reddit's safe area, clear of the app's buttons, avatar and fade", () => {
    // 1040 × 460 at x 1190, y 390, less 37px on each side.
    expect(contentBox(BANNER_FORMATS.reddit)).toEqual({
      left: 1227,
      top: 427,
      width: 966,
      height: 386,
    });
  });

  it("is inside the part every device shows, when devices crop the banner", () => {
    // YouTube's 1546 × 423 phone view, centered in 2560 × 1440, less 34px on each side.
    expect(contentBox(BANNER_FORMATS.youtube)).toEqual({
      left: 541,
      top: 543,
      width: 1478,
      height: 355,
    });
  });
});

describe("fitScale", () => {
  it("is limited by whichever side runs out first", () => {
    expect(fitScale({ width: 1000, height: 300 }, { width: 500, height: 100 })).toBe(2);
    expect(fitScale({ width: 1000, height: 300 }, { width: 200, height: 150 })).toBe(2);
  });

  it("shrinks content larger than the box", () => {
    expect(fitScale({ width: 400, height: 100 }, { width: 800, height: 100 })).toBe(0.5);
  });
});

describe("placeContent", () => {
  const box = { left: 0, top: 0, width: 1000, height: 400 };
  const credit = { left: 800, top: 370, width: 200, height: 30 };
  const logo = { left: 800, top: 0, width: 200, height: 60 };
  const place = (height: number, overlays: Rect[], parts?: Rect[]) => {
    const natural = { width: 1000, height };
    return placeContent({
      box,
      natural,
      scale: 1,
      position: { x: 50, y: 50 },
      parts: parts ?? [{ left: 0, top: 0, ...natural }],
      overlays,
    });
  };

  it("centers the content when nothing is in the way", () => {
    expect(place(300, [])).toEqual({ scale: 1, left: 0, top: 50 });
    expect(place(200, [credit])).toEqual({ scale: 1, left: 0, top: 100 });
  });

  it("moves the content just enough, without shrinking it", () => {
    // The credit starts at 370, and the gap is 10.
    expect(place(340, [credit])).toEqual({ scale: 1, left: 0, top: 20 });
    expect(place(300, [logo])).toEqual({ scale: 1, left: 0, top: 70 });
  });

  it("shrinks the content when it can't move clear", () => {
    const { scale, top } = place(400, [credit]);
    expect(scale).toBeCloseTo(0.9);
    expect(top + 400 * scale).toBeLessThanOrEqual(360);
  });

  it("keeps clear of the logo and the credit together", () => {
    const { scale, top } = place(400, [logo, credit]);
    expect(top).toBeGreaterThanOrEqual(70);
    expect(top + 400 * scale).toBeLessThanOrEqual(360);
  });

  it("ignores an overlay over an empty part of the content", () => {
    const name = { left: 0, top: 0, width: 300, height: 60 };
    const grid = { left: 0, top: 80, width: 1000, height: 320 };
    expect(place(400, [logo], [name, grid])).toEqual({ scale: 1, left: 0, top: 0 });
  });

  it("gives up instead of making the content tiny", () => {
    const large = { left: 0, top: 100, width: 1000, height: 300 };
    expect(place(400, [large])).toEqual({ scale: 1, left: 0, top: 0 });
  });
});
