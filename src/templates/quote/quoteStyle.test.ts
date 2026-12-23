import { describe, expect, it } from "vitest";
import { quoteStyleFromSettings } from "./quoteStyle";
import { templateRegistry } from "@/src/templates/registry";
import type { TemplateSettings } from "@/src/templates/schemas";
import type { Theme } from "@/src/theme/theme";

/** The quote's style with `settings` over the quote banner's defaults. */
function quoteStyle(settings: Partial<TemplateSettings["quote"]>, uiTheme: Theme) {
  return quoteStyleFromSettings(
    { ...templateRegistry["quote"].initialSettings, ...settings },
    uiTheme,
  );
}

describe("quoteStyleFromSettings", () => {
  it("is bold Inter with curly marks in the text color by default", () => {
    expect(quoteStyle({}, "dark")).toMatchObject({
      fontFamily: "var(--font-inter), sans-serif",
      fontWeight: 700,
      fontStyle: "normal",
      marks: "curly",
      color: undefined,
      markColor: undefined,
      authorColor: undefined,
      authorPrefix: "— ",
    });
  });

  it("sets the author's color and what comes before the name", () => {
    expect(quoteStyle({ authorColor: "amber", authorPrefix: "tilde" }, "light")).toMatchObject({
      authorColor: "#b45309",
      authorPrefix: "~ ",
    });
    expect(quoteStyle({ authorPrefix: "none" }, "dark").authorPrefix).toBe("");
  });

  it("uses Inter's own italic, and the font's italic style elsewhere", () => {
    expect(quoteStyle({ fontStyle: "italic" }, "dark")).toMatchObject({
      fontFamily: "var(--font-inter-italic), sans-serif",
      authorFontFamily: "var(--font-inter), sans-serif",
      fontWeight: 400,
      fontStyle: "italic",
    });
    expect(
      quoteStyle({ font: "playfair-display", fontStyle: "semibold-italic" }, "dark"),
    ).toMatchObject({
      fontFamily: "var(--font-playfair-display), serif",
      fontWeight: 600,
      fontStyle: "italic",
    });
  });

  it("sets a font without an italic upright, keeping the weight", () => {
    expect(quoteStyle({ font: "caveat", fontStyle: "bold-italic" }, "dark")).toMatchObject({
      fontFamily: "var(--font-caveat), cursive",
      fontWeight: 700,
      fontStyle: "normal",
    });
  });

  it("sets text marks around the text, but not for the decorative styles", () => {
    expect(quoteStyle({ quoteMarks: "guillemets" }, "dark").textMarks).toEqual(["«", "»"]);
    expect(quoteStyle({ quoteMarks: "large-above" }, "dark").textMarks).toBeUndefined();
  });

  it("colors the marks like the quote unless they have their own color", () => {
    expect(quoteStyle({ quoteColor: "blue" }, "dark").markColor).toBe("#60a5fa");
    expect(quoteStyle({ quoteColor: "blue", markColor: "#ff6600" }, "dark").markColor).toBe(
      "#ff6600",
    );
  });
});
