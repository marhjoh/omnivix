import { describe, expect, it } from "vitest";
import { templateRegistry } from "@/src/templates/registry";
import { creditFromSettings, isDefaultCreditPosition } from "./credit";

const base = templateRegistry["quote"].initialSettings;

describe("creditFromSettings", () => {
  it("is none by default", () => {
    expect(base.creditStyle).toBe("none");
    expect(creditFromSettings(base)).toBeUndefined();
  });

  it("shows the logo at the bottom right, inside the banner's padding", () => {
    expect(creditFromSettings({ ...base, creditStyle: "chip", format: "wide" })).toEqual({
      style: "chip",
      content: "logo",
      haze: 0,
      position: { x: 100, y: 100 },
      height: 20,
      box: { left: 32, top: 32, width: 1520, height: 332 },
    });
  });

  it("scales with the banner height and keeps a moved position", () => {
    expect(
      creditFromSettings({
        ...base,
        creditStyle: "stacked",
        creditContent: "repo",
        format: "header",
        creditPosition: { x: 0, y: 0 },
      }),
    ).toMatchObject({ content: "repo", position: { x: 0, y: 0 }, height: 25 });
  });

  it("hazes only photos stronger than the default opacity", () => {
    const photo = { ...base, creditStyle: "stacked", backgroundImage: "/backgrounds/chicago.avif" };
    expect(creditFromSettings({ ...photo, creditStyle: "stacked" })?.haze).toBe(0);
    expect(
      creditFromSettings({ ...photo, creditStyle: "stacked", backgroundOpacity: 64 })?.haze,
    ).toBe(0.5);
    expect(
      creditFromSettings({ ...photo, creditStyle: "stacked", backgroundOpacity: 100 })?.haze,
    ).toBe(1);
  });
});

describe("isDefaultCreditPosition", () => {
  it("is true at the bottom right", () => {
    expect(isDefaultCreditPosition(base)).toBe(true);
    expect(isDefaultCreditPosition({ ...base, creditPosition: { x: 100, y: 100 } })).toBe(true);
    expect(isDefaultCreditPosition({ ...base, creditPosition: { x: 0, y: 100 } })).toBe(false);
  });
});
