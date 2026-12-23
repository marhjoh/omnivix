import type { KeyboardEvent } from "react";
import { describe, expect, it } from "vitest";
import { arrowStep, describePosition, frameAround } from "./dragFrame";

const key = (key: string, shiftKey = false) => ({ key, shiftKey }) as KeyboardEvent;

describe("frameAround", () => {
  it("frames the item with a gap, and hides until it's measured", () => {
    expect(frameAround({ left: 10, top: 20, width: 30, height: 40 })).toEqual({
      left: 6,
      top: 16,
      width: 38,
      height: 48,
    });
    expect(frameAround(null)).toEqual({ visibility: "hidden" });
  });
});

describe("arrowStep", () => {
  it("moves 2% per arrow key, 10% with Shift, and ignores other keys", () => {
    expect(arrowStep(key("ArrowLeft"))).toEqual({ x: -2, y: 0 });
    expect(arrowStep(key("ArrowDown", true))).toEqual({ x: 0, y: 10 });
    expect(arrowStep(key("Enter"))).toBeNull();
  });
});

describe("describePosition", () => {
  it("names the edges and the middle", () => {
    expect(describePosition({ x: 0, y: 0 })).toBe("left, top");
    expect(describePosition({ x: 50, y: 50 })).toBe("center, middle");
    expect(describePosition({ x: 100, y: 100 })).toBe("right, bottom");
  });

  it("gives whole percentages in between", () => {
    expect(describePosition({ x: 37.4, y: 100 })).toBe("37% from the left, bottom");
    expect(describePosition({ x: 0, y: 20.6 })).toBe("left, 21% from the top");
  });
});
