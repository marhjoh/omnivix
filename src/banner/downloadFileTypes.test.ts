import { describe, expect, it } from "vitest";
import { BANNER_FORMATS } from "@/src/banner/formats";
import { shownDownloadFileType } from "./downloadFileTypes";

describe("shownDownloadFileType", () => {
  it("keeps the choice when the banner can take it", () => {
    expect(shownDownloadFileType(BANNER_FORMATS.wide, "transparent", false)).toBe("transparent");
    expect(shownDownloadFileType(BANNER_FORMATS.wide, "jpeg", true)).toBe("jpeg");
  });

  it("falls back to JPEG for a size that only takes JPEG", () => {
    expect(shownDownloadFileType(BANNER_FORMATS.reddit, "transparent", false)).toBe("jpeg");
    expect(shownDownloadFileType(BANNER_FORMATS.reddit, "png", false)).toBe("jpeg");
  });

  it("falls back to PNG when a background image is picked", () => {
    expect(shownDownloadFileType(BANNER_FORMATS.wide, "transparent", true)).toBe("png");
  });
});
