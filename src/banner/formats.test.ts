import { describe, expect, it } from "vitest";
import {
  BANNER_FORMATS,
  fileTypeFor,
  pixelRatioFor,
  normalizeBannerFormat,
  platformOf,
  formatOfPlatform,
  shownView,
  viewRect,
} from "./formats";

describe("normalizeBannerFormat", () => {
  it("keeps valid formats", () => {
    expect(normalizeBannerFormat("card")).toBe("card");
  });

  it("falls back for unknown values", () => {
    expect(normalizeBannerFormat("square")).toBe("wide");
    expect(normalizeBannerFormat(undefined, "header")).toBe("header");
  });
});

describe("viewRect", () => {
  it("is the whole banner for a format every device shows in full", () => {
    expect(viewRect(BANNER_FORMATS.wide, "phone")).toEqual({
      left: 0,
      top: 0,
      width: 1584,
      height: 396,
    });
  });

  it("centers a cropped view in the banner", () => {
    expect(viewRect(BANNER_FORMATS.youtube, "phone")).toEqual({
      left: 507,
      top: 509,
      width: 1546,
      height: 423,
    });
    expect(viewRect(BANNER_FORMATS.youtube, "desktop")).toMatchObject({ left: 0, width: 2560 });
    expect(viewRect(BANNER_FORMATS.youtube, "tv")).toEqual({
      left: 0,
      top: 0,
      width: 2560,
      height: 1440,
    });
  });
});

describe("shownView", () => {
  it("falls back to the phone view when the format has no such view", () => {
    expect(shownView(BANNER_FORMATS.youtube, "tv")).toBe("tv");
    expect(shownView(BANNER_FORMATS.reddit, "tv")).toBe("phone");
  });
});

describe("fileTypeFor", () => {
  it("keeps a file type the platform takes", () => {
    expect(fileTypeFor(BANNER_FORMATS.wide, "jpeg")).toBe("jpeg");
    expect(fileTypeFor(BANNER_FORMATS.wide)).toBe("png");
  });

  it("uses the platform's own when it doesn't take the chosen one", () => {
    expect(fileTypeFor(BANNER_FORMATS.reddit, "png")).toBe("jpeg");
    expect(fileTypeFor(BANNER_FORMATS.reddit)).toBe("jpeg");
  });
});

describe("pixelRatioFor", () => {
  it("keeps a ratio the format takes", () => {
    expect(pixelRatioFor(BANNER_FORMATS.wide, "png", 2)).toBe(2);
    expect(pixelRatioFor(BANNER_FORMATS.youtube, "jpeg", 1)).toBe(1);
  });

  it("lowers it to the format's largest ratio for the file type", () => {
    expect(pixelRatioFor(BANNER_FORMATS.youtube, "png", 3)).toBe(1);
    expect(pixelRatioFor(BANNER_FORMATS.youtube, "jpeg", 3)).toBe(1);
    expect(pixelRatioFor(BANNER_FORMATS.youtube, "png")).toBe(1);
    expect(pixelRatioFor(BANNER_FORMATS.wide, "png")).toBe(3);
  });
});

describe("formatOfPlatform", () => {
  it("is the format the platform's banners use", () => {
    expect(formatOfPlatform("bluesky")).toBe("header");
    expect(formatOfPlatform("reddit")).toBe("reddit");
    expect(formatOfPlatform("myspace")).toBeUndefined();
  });
});

describe("platformOf", () => {
  it("keeps a platform from the banner's format", () => {
    expect(platformOf({ format: "header", platform: "bluesky" }).name).toBe("Bluesky");
  });

  it("falls back to the format's first platform", () => {
    expect(platformOf({ format: "header" }).id).toBe("x");
    // A saved platform from another format, e.g. after a link set `format`.
    expect(platformOf({ format: "wide", platform: "bluesky" }).id).toBe("linkedin");
  });
});
