import { describe, expect, it } from "vitest";
import { getTemplates } from "@/src/templates/registry";
import type { BannerSettings, SettingField } from "@/src/templates/types";
import { GRID_COLOR_IDS } from "@/src/banner/contribution-grid/gridColors";
import { LATEST_YEAR } from "@/src/github/contributionYear";
import { encodeAiUsage, USAGE_DAYS } from "@/src/templates/ai-usage/aiUsage";
import { bannerImageUrl, linkQuery, studioUrl } from "./links";
import { parseLinkSettings } from "./parseLinkSettings";

/** A valid value for the setting that isn't its default. */
function changed(field: SettingField, initial: unknown): unknown {
  if (field.normalize) return field.normalize("Ship it 2!");
  switch (field.type) {
    case "toggle":
      return !initial;
    case "range":
      return initial === field.min ? field.max : field.min;
    case "formatSelect":
      return "header";
    case "backgroundPicker":
      return "/backgrounds/london.avif";
    case "logoPicker":
      return "https://example.com/logo.svg";
    case "photoPicker":
      return "https://example.com/photo.jpg";
    case "colorPicker":
      return "#ff6600";
    case "repoMultiSelect":
      return "omnivix, dotfiles";
    case "iconPicker":
      return "rust, git";
    case "feedLink":
      return "https://example.com/feed.xml";
    case "certificationList":
      return "AWS Solutions Architect, Associate|AWS|2024|;CKA|Linux Foundation||linuxfoundation";
    case "usagePaste":
      return encodeAiUsage({
        end: "2026-11-07",
        levels: "1".repeat(USAGE_DAYS),
        tokens: 5000,
        cost: null,
        models: [{ name: "Sonnet 4.5", percent: 100 }],
        agents: [],
      });
    case "text":
    case "textarea":
      return "Ship it, (twice) & smile #1";
  }
  if (field.key === "gridColors") return GRID_COLOR_IDS.find((id) => id !== initial);
  if (field.key === "year") return LATEST_YEAR;
  return field.options!.find((option) => option.value !== initial)!.value;
}

const DRAGGED = {
  backgroundPosition: { x: 25.5, y: 80 },
  backgroundZoom: 1.25,
  backgroundOpacity: 60,
  contentPosition: { x: 100, y: 0 },
  logoPosition: { x: 0, y: 0 },
  creditPosition: { x: 0, y: 50 },
};

const IMAGE_OPTIONS = { fileType: "png", pixelRatio: 3, uiTheme: "dark" } as const;

describe("linkQuery", () => {
  for (const { meta, schema, initialSettings } of getTemplates()) {
    it(`writes what parseLinkSettings reads back for ${meta.id}`, () => {
      const defaults: Readonly<Record<string, unknown>> = initialSettings;
      const linked = {
        ...Object.fromEntries(
          schema.map((field) => [field.key, changed(field, defaults[field.key])]),
        ),
        ...DRAGGED,
      };
      const username = meta.needsUsername ? "octocat" : null;
      // `changed` gives each field a value it takes.
      const settings = {
        ...initialSettings,
        ...linked,
        ...(username && { username }),
      } as BannerSettings;
      const query = linkQuery(meta.id, settings);
      const url = new URL(
        bannerImageUrl("https://omnivix.example", meta.id, query!, IMAGE_OPTIONS),
      );
      expect(parseLinkSettings(meta.id, Object.fromEntries(url.searchParams))).toEqual({
        settings: linked,
        username,
      });
    });
  }

  it("leaves out the defaults", () => {
    const { initialSettings } = getTemplates().find(({ meta }) => meta.id === "github")!;
    expect(String(linkQuery("github", { ...initialSettings, username: "octocat" }))).toBe(
      "username=octocat",
    );
  });

  it("keeps a cleared setting whose default isn't empty", () => {
    const { initialSettings } = getTemplates().find(({ meta }) => meta.id === "intro")!;
    const query = linkQuery("intro", { ...initialSettings, github: "" })!;
    expect(String(query)).toBe("github=");
    expect(parseLinkSettings("intro", Object.fromEntries(query))?.settings).toEqual({
      github: "",
    });
  });

  it("can't link an upload", () => {
    const { initialSettings } = getTemplates().find(({ meta }) => meta.id === "quote")!;
    expect(
      linkQuery("quote", { ...initialSettings, logoImage: "data:image/png;base64,AAAA" }),
    ).toBeNull();
  });
});

describe("bannerImageUrl", () => {
  const query = new URLSearchParams({ username: "octocat", contentPosition: "100,0" });

  it("keeps positions readable and leaves out the default ratio and theme", () => {
    expect(bannerImageUrl("https://omnivix.example", "github", query, IMAGE_OPTIONS)).toBe(
      "https://omnivix.example/banner/github.png?username=octocat&contentPosition=100,0",
    );
  });

  it("names the file type, ratio and theme when they aren't the defaults", () => {
    expect(
      bannerImageUrl("https://omnivix.example", "github", query, {
        fileType: "jpeg",
        pixelRatio: 1,
        uiTheme: "light",
      }),
    ).toBe(
      "https://omnivix.example/banner/github.jpg?username=octocat&contentPosition=100,0&pixelRatio=1&uiTheme=light",
    );
  });

  it("names a transparent background on a PNG", () => {
    expect(
      bannerImageUrl("https://omnivix.example", "github", query, {
        ...IMAGE_OPTIONS,
        fileType: "transparent",
      }),
    ).toBe(
      "https://omnivix.example/banner/github.png?username=octocat&contentPosition=100,0&transparent=true",
    );
  });
});

describe("studioUrl", () => {
  it("opens the studio with the banner's settings", () => {
    const query = new URLSearchParams({ username: "octocat", creditStyle: "chip" });
    expect(studioUrl("https://omnivix.example", "github", query)).toBe(
      "https://omnivix.example/studio/github?username=octocat&creditStyle=chip",
    );
  });

  it("is the template's studio without settings", () => {
    expect(studioUrl("https://omnivix.example", "quote", new URLSearchParams())).toBe(
      "https://omnivix.example/studio/quote",
    );
  });
});
