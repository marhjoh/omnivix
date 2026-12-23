import { describe, expect, it } from "vitest";
import { withLink } from "./linkSettings";
import { parseLinkSettings } from "./parseLinkSettings";

describe("parseLinkSettings", () => {
  it("leaves out values that aren't valid, keeping the rest", () => {
    expect(
      parseLinkSettings("github", {
        username: "not a username",
        gridColors: "neon",
        showContributionCount: "maybe",
        alignment: "left",
      }),
    ).toEqual({ settings: { alignment: "left" }, username: null });
  });

  it("ignores unknown keys, uploads and settings the template doesn't have", () => {
    expect(
      parseLinkSettings("quote", {
        utm_source: "x",
        username: "marhjoh",
        gridColors: "sunset",
        backgroundImage: "data:image/png;base64,AAAA",
      }),
    ).toBeNull();
  });

  it("ignores a number without a value, which would read as 0", () => {
    expect(parseLinkSettings("quote", { backgroundOpacity: "" })).toBeNull();
    expect(parseLinkSettings("quote", { backgroundOpacity: " " })).toBeNull();
    expect(parseLinkSettings("quote", { backgroundOpacity: "0" })?.settings).toEqual({
      backgroundOpacity: 0,
    });
  });

  it("accepts presets and https links as backgrounds", () => {
    expect(
      parseLinkSettings("quote", { backgroundImage: "https://example.com/photo.jpg" })?.settings,
    ).toEqual({ backgroundImage: "https://example.com/photo.jpg" });
    expect(
      parseLinkSettings("quote", { backgroundImage: "http://example.com/photo.jpg" }),
    ).toBeNull();
  });

  it("leaves out positions that aren't x,y from 0 to 100", () => {
    expect(
      parseLinkSettings("quote", { contentPosition: "120,0", backgroundPosition: "50" }),
    ).toBeNull();
  });

  it("reads a logo link with its size and position", () => {
    expect(
      parseLinkSettings("quote", {
        logoImage: "https://example.com/logo.svg",
        logoSize: "l",
        logoPosition: "0,0",
      })?.settings,
    ).toEqual({
      logoImage: "https://example.com/logo.svg",
      logoSize: "l",
      logoPosition: { x: 0, y: 0 },
    });
    expect(parseLinkSettings("quote", { logoImage: "/backgrounds/seoul.avif" })).toBeNull();
  });

  it("uses the first of repeated values", () => {
    expect(parseLinkSettings("quote", { quote: ["Hi", "Bye"] })?.settings).toEqual({
      quote: "Hi",
    });
  });
});

describe("withLink", () => {
  const saved = {
    settings: {
      alignment: "right",
      backgroundImage: "/backgrounds/seoul.avif",
      backgroundPosition: { x: 20, y: 70 },
      backgroundZoom: 1.25,
    },
    username: "saved-user",
  };

  it("applies the link over the saved settings and username", () => {
    expect(withLink(saved, { settings: { alignment: "left" }, username: "linked-user" })).toEqual({
      settings: { ...saved.settings, alignment: "left" },
      username: "linked-user",
    });
  });

  it("doesn't move a linked background to the saved one's position, but keeps the zoom", () => {
    const result = withLink(saved, {
      settings: { backgroundImage: "/backgrounds/sydney.avif" },
      username: null,
    });
    expect(result.settings).toEqual({
      alignment: "right",
      backgroundImage: "/backgrounds/sydney.avif",
      backgroundZoom: 1.25,
    });
    expect(result.username).toBe("saved-user");
  });

  it("moves a linked background to the link's position", () => {
    const result = withLink(saved, {
      settings: { backgroundImage: "/backgrounds/sydney.avif", backgroundPosition: { x: 0, y: 0 } },
      username: null,
    });
    expect(result.settings).toEqual({
      alignment: "right",
      backgroundImage: "/backgrounds/sydney.avif",
      backgroundPosition: { x: 0, y: 0 },
      backgroundZoom: 1.25,
    });
  });

  it("keeps the saved settings without a link", () => {
    expect(withLink(saved, null)).toBe(saved);
  });
});
