import { describe, expect, it } from "vitest";
import { templateRegistry } from "@/src/templates/registry";
import { exportFields } from "./exportFields";

const banner = {
  templateId: "contribution",
  format: "wide",
  fileType: "png",
  settings: {
    ...templateRegistry["contribution"].initialSettings,
    gridColors: "sunset",
    backgroundImage: "/backgrounds/seoul.avif",
  },
} as const;

describe("exportFields", () => {
  it("counts the export by source, template, format, file type, theme and background", () => {
    expect(exportFields("download", { ...banner, uiTheme: "light" }, 7.2)).toEqual([
      "exports",
      "exports:seconds:8",
      "exports:source:download",
      "exports:template:contribution",
      "exports:size:wide",
      "exports:ui-theme:light",
      "exports:background:seoul",
      "exports:credit:none",
      "exports:format:png",
      "exports:grid-colors:sunset",
    ]);
  });

  it.each([
    [undefined, "none"],
    ["", "none"],
    ["data:image/png;base64,AAAA", "upload"],
    ["https://example.com/photo.jpg?user=me", "link"],
    ["/backgrounds/unknown.avif", "other"],
  ])("never stores the image itself (%s)", (backgroundImage, kind) => {
    // The quote banner has no grid colors.
    const settings = { ...templateRegistry["quote"].initialSettings, backgroundImage };
    const fields = exportFields("image-url", { ...banner, templateId: "quote", settings }, 60);
    expect(fields).toContain(`exports:background:${kind}`);
    expect(fields).toContain("exports:ui-theme:dark");
    expect(fields).toContain("exports:seconds:45");
    expect(fields.some((field) => field.startsWith("exports:grid-colors"))).toBe(false);
  });

  it("leaves a copy out of the file types", () => {
    const fields = exportFields("copy", banner, 7);
    expect(fields).toContain("exports:source:copy");
    expect(fields.some((field) => field.startsWith("exports:format"))).toBe(false);
  });

  it("counts a transparent PNG as its own file type", () => {
    const fields = exportFields("download", { ...banner, transparent: true }, 7);
    expect(fields).toContain("exports:format:transparent");
    expect(fields).not.toContain("exports:format:png");
  });
});
