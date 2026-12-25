import { describe, expect, it } from "vitest";
import { applySavedSettings, isSavableImage, POSITION_KEYS } from "./savedSettings";
import { getTemplates, templateRegistry } from "@/src/templates/registry";
import { checkTemplateSettings } from "@/src/templates/schemas";

describe("isSavableImage", () => {
  it.each(["/backgrounds/seoul.avif", "https://example.com/photo.jpg"])("keeps %s", (value) => {
    expect(isSavableImage("backgroundImage", value)).toBe(true);
  });

  it.each([
    "data:image/png;base64,AAAA",
    "http://example.com/photo.jpg",
    "/backgrounds/missing.avif",
    "/etc/passwd",
    undefined,
  ])("leaves out %s", (value) => {
    expect(isSavableImage("backgroundImage", value)).toBe(false);
  });

  it("keeps https logos, not built-in backgrounds or uploads", () => {
    expect(isSavableImage("logoImage", "https://example.com/logo.svg")).toBe(true);
    expect(isSavableImage("logoImage", "/backgrounds/seoul.avif")).toBe(false);
    expect(isSavableImage("logoImage", "data:image/png;base64,AAAA")).toBe(false);
  });
});

describe("applySavedSettings backgrounds", () => {
  const defaults = { ...templateRegistry["quote"].initialSettings };

  it("restores a saved preset with its position, zoom and opacity", () => {
    const saved = {
      backgroundImage: "/backgrounds/seoul.avif",
      backgroundPosition: { x: 20, y: 70 },
      backgroundZoom: 1.2,
      backgroundOpacity: 60,
    };
    expect(applySavedSettings(defaults, "quote", saved, null)).toMatchObject(saved);
  });

  it("drops a background that can't be saved with its position, and keeps its zoom", () => {
    const settings = applySavedSettings(
      defaults,
      "quote",
      {
        backgroundImage: "data:image/png;base64,AAAA",
        backgroundPosition: { x: 20, y: 70 },
        backgroundZoom: 1.2,
      },
      null,
    );
    expect(settings.backgroundImage).toBeUndefined();
    expect(settings.backgroundPosition).toBeUndefined();
    expect(settings.backgroundZoom).toBe(1.2);
  });
});

describe("applySavedSettings positions", () => {
  const defaults = { ...templateRegistry["github"].initialSettings };

  it("restores a moved content, kept between 0 and 100", () => {
    expect(
      applySavedSettings(defaults, "github", { contentPosition: { x: 30, y: 120 } }, "a")
        .contentPosition,
    ).toEqual({ x: 30, y: 100 });
  });

  it("drops a position that isn't one", () => {
    const result = applySavedSettings(
      defaults,
      "github",
      { contentPosition: "30,10", backgroundPosition: { x: 1 } },
      "a",
    );
    expect(result).not.toHaveProperty("contentPosition");
    expect(result).not.toHaveProperty("backgroundPosition");
  });
});

describe("applySavedSettings logos", () => {
  const defaults = { ...templateRegistry["quote"].initialSettings };

  it("keeps a linked logo with its size and position", () => {
    const saved = {
      logoImage: "https://example.com/logo.svg",
      logoSize: "xl",
      logoPosition: { x: 0, y: 100 },
    };
    expect(applySavedSettings(defaults, "quote", saved, null)).toMatchObject(saved);
  });

  it("drops an uploaded logo but keeps its place and size for the next one", () => {
    const result = applySavedSettings(
      defaults,
      "quote",
      { logoImage: "data:image/png;base64,AAAA", logoSize: "s", logoPosition: { x: 0, y: 0 } },
      null,
    );
    expect(result).not.toHaveProperty("logoImage");
    expect(result).toMatchObject({ logoSize: "s", logoPosition: { x: 0, y: 0 } });
  });
});

describe("applySavedSettings values", () => {
  const defaults = templateRegistry["repos"].initialSettings;

  it("keeps saved values the controls could have set", () => {
    const saved = { showStars: false, repoCount: 3, platform: "x", backgroundZoom: 1.2 };
    expect(applySavedSettings(defaults, "repos", saved, "a")).toMatchObject(saved);
  });

  it("falls back to the default for a value of the wrong type or out of range", () => {
    const result = applySavedSettings(
      defaults,
      "repos",
      { showStars: "no", repoCount: 99, selectedRepos: 1, backgroundZoom: 9, platform: "myspace" },
      "a",
    );
    expect(result).toMatchObject({
      showStars: defaults.showStars,
      repoCount: defaults.repoCount,
      selectedRepos: defaults.selectedRepos,
    });
    expect(result).not.toHaveProperty("backgroundZoom");
    expect(result).not.toHaveProperty("platform");
  });
});

describe("applySavedSettings and the template schemas", () => {
  // Wrong for most settings: the wrong type, out of range, or not one of the options.
  const BAD_VALUES = [null, true, -1, 9999, "nope", { x: 1 }];
  const OPTIONAL_KEYS = [
    ...POSITION_KEYS,
    "backgroundImage",
    "logoImage",
    "backgroundZoom",
    "backgroundOpacity",
  ];

  for (const { meta, schema, initialSettings } of getTemplates()) {
    it.each(BAD_VALUES)(
      `gives ${meta.id} settings its schema takes, when %j was saved`,
      (value) => {
        const keys = [...Object.keys(initialSettings), ...OPTIONAL_KEYS];
        const saved = Object.fromEntries(keys.map((key) => [key, value]));
        const settings: Readonly<Record<string, unknown>> = applySavedSettings(
          initialSettings,
          meta.id,
          saved,
          "octocat",
        );
        // A banner can wait for its input, such as the AI usage banner's paste.
        const waiting = schema
          .filter((field) => field.required && settings[field.key] === "")
          .map((field) => ({ path: `settings.${field.key}`, message: "Required" }));
        const result = checkTemplateSettings(meta.id, settings);
        expect(result.ok ? [] : result.issues).toEqual(waiting);
      },
    );
  }
});
