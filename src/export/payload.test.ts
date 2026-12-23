import { describe, expect, it } from "vitest";
import { parseExportRequest } from "./payload";

const request = { templateId: "quote", format: "wide", settings: {} };

describe("parseExportRequest", () => {
  it("rejects a pixel ratio the format can't be exported at in that file type", () => {
    const youtube = { ...request, format: "youtube" };
    expect(parseExportRequest({ ...youtube, pixelRatio: 2 })).toEqual({
      ok: false,
      issues: [
        { path: "pixelRatio", message: 'Must be 1 for format "youtube" with file type "png"' },
      ],
    });
    expect(parseExportRequest({ ...youtube, pixelRatio: 3, fileType: "jpeg" })).toEqual({
      ok: false,
      issues: [
        { path: "pixelRatio", message: 'Must be 1 for format "youtube" with file type "jpeg"' },
      ],
    });
    expect(parseExportRequest({ ...youtube, pixelRatio: 1 }).ok).toBe(true);
    expect(parseExportRequest(youtube).ok).toBe(true);
  });

  it("rejects a file type the format can't be exported as", () => {
    expect(parseExportRequest({ ...request, format: "reddit", fileType: "png" })).toEqual({
      ok: false,
      issues: [{ path: "fileType", message: 'Must be "jpeg" for format "reddit"' }],
    });
  });

  it("takes a transparent background for PNG only", () => {
    const transparent = parseExportRequest({ ...request, transparent: true });
    expect(transparent.ok && transparent.request.transparent).toBe(true);
    const issue = (fileType: string) => ({
      path: "transparent",
      message: `Must be false for file type "${fileType}", which has no transparency`,
    });
    expect(parseExportRequest({ ...request, fileType: "jpeg", transparent: true })).toEqual({
      ok: false,
      issues: [issue("jpeg")],
    });
    expect(parseExportRequest({ ...request, format: "reddit", transparent: true })).toEqual({
      ok: false,
      issues: [issue("jpeg")],
    });
  });

  it("refuses a transparent background with a background image", () => {
    const settings = { backgroundImage: "/backgrounds/seoul.avif" };
    expect(parseExportRequest({ ...request, settings, transparent: true })).toEqual({
      ok: false,
      issues: [{ path: "transparent", message: "Must be false with a background image" }],
    });
  });

  it("uses the format's own file type when none is sent", () => {
    const reddit = parseExportRequest({ ...request, format: "reddit" });
    expect(reddit.ok && reddit.request.fileType).toBe("jpeg");
    const wide = parseExportRequest(request);
    expect(wide.ok && wide.request.fileType).toBe("png");
  });

  it("fills in the template's defaults, so a caller only sends what it changes", () => {
    const result = parseExportRequest({
      templateId: "quote",
      format: "header",
      settings: { quote: "Hi" },
    });
    expect(result.ok && result.request.settings).toMatchObject({
      quote: "Hi",
      author: "Omnivix",
      alignment: "center",
      format: "header",
    });
  });

  it("names each field that failed", () => {
    const result = parseExportRequest({
      templateId: "quote",
      format: "wide",
      settings: { quote: "x".repeat(1000), alignment: "diagonal" },
    });
    expect(!result.ok && result.issues.map((issue) => issue.path)).toEqual([
      "settings.alignment",
      "settings.quote",
    ]);
  });

  it("requires the username for GitHub banners", () => {
    const result = parseExportRequest({ templateId: "github", format: "wide", settings: {} });
    expect(!result.ok && result.issues).toEqual([
      { path: "settings.username", message: "Required" },
    ]);
  });

  it("only accepts a GitHub username", () => {
    const result = parseExportRequest({
      templateId: "github",
      format: "wide",
      settings: { username: "not a username" },
    });
    expect(!result.ok && result.issues).toEqual([
      { path: "settings.username", message: "Must be a GitHub username" },
    ]);
  });

  it("takes at most six repository names", () => {
    const parse = (selectedRepos: string) =>
      parseExportRequest({
        templateId: "repos",
        format: "wide",
        settings: { username: "marhjoh", repoSource: "selected", selectedRepos },
      });
    expect(parse("omnivix, dotfiles, my_repo.js").ok).toBe(true);
    const tooMany = parse("a,b,c,d,e,f,g");
    expect(!tooMany.ok && tooMany.issues).toEqual([
      {
        path: "settings.selectedRepos",
        message: "Must be at most 6 repository names, comma-separated",
      },
    ]);
    expect(parse("not a repo").ok).toBe(false);
  });

  it("only accepts the real grid colors", () => {
    const result = parseExportRequest({
      templateId: "contribution",
      format: "wide",
      settings: { username: "marhjoh", gridColors: "neon" },
    });
    expect(!result.ok && result.issues.map((issue) => issue.path)).toEqual(["settings.gridColors"]);
  });

  it("ignores grid colors on banners without a grid", () => {
    const result = parseExportRequest({
      templateId: "quote",
      format: "wide",
      settings: { gridColors: "neon" },
    });
    expect(result.ok).toBe(true);
  });

  it("checks the request's own fields first", () => {
    const result = parseExportRequest({ templateId: "quote", format: "huge", settings: {} });
    expect(!result.ok && result.issues.map((issue) => issue.path)).toEqual(["format"]);
  });

  it("reports a body that isn't an object", () => {
    const result = parseExportRequest(null);
    expect(!result.ok && result.issues.map((issue) => issue.path)).toEqual(["request"]);
  });

  it("doesn't echo values back", () => {
    const secret = "do-not-echo-this-value";
    const result = parseExportRequest({
      templateId: "quote",
      format: "wide",
      settings: { alignment: secret },
    });
    expect(JSON.stringify(result)).not.toContain(secret);
  });
});

describe("parseExportRequest year", () => {
  const contributions = { templateId: "contribution", format: "wide" };

  it("accepts latest", () => {
    const settings = { username: "x", year: "latest" };
    expect(parseExportRequest({ ...contributions, settings }).ok).toBe(true);
  });

  it("rejects a year that isn't four digits or latest, instead of failing the render", () => {
    const result = parseExportRequest({
      ...contributions,
      settings: { username: "x", year: "abc" },
    });
    expect(result).toMatchObject({ ok: false, issues: [{ path: "settings.year" }] });
  });
});
