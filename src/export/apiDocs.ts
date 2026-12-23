// Builds the export API, studio link and image URL sections of /llms.txt from the templates, formats
// and file types. This keeps the docs in step with what the API and the studio accept.
import { BACKGROUND_PRESETS } from "@/src/banner/backgroundPresets";
import {
  DEFAULT_FILE_TYPE,
  FILE_TYPES,
  DEFAULT_PIXEL_RATIO,
  PIXEL_RATIOS,
} from "@/src/images/fileTypes";
import { MAX_REPOS } from "@/src/templates/repos/repoSelection";
import { MAX_ICONS } from "@/src/icons/iconSelection";
import { MAX_CERTIFICATIONS } from "@/src/templates/certifications/certifications";
import {
  BANNER_FORMATS,
  BANNER_FORMAT_IDS,
  fileTypesOf,
  pixelRatiosOf,
  platformNames,
} from "@/src/banner/formats";
import { getTemplates } from "@/src/templates/registry";
import { DEFAULT_THEME, THEMES } from "@/src/theme/theme";
import type { SettingField, TemplateId } from "@/src/templates/types";
import { listText } from "@/src/lib/text";
import type { TimedLimit } from "@/src/api/apiError";
import { LIMIT_TITLES } from "@/src/api/limitMessages";
import { studioPath } from "@/src/settings/links";
import { currentYear, LATEST_YEAR } from "@/src/github/contributionYear";
import { linkTypeNamesOf } from "@/src/export/images";
import { GRID_COLOR_IDS } from "@/src/banner/contribution-grid/gridColors";
import {
  DEFAULT_BACKGROUND_OPACITY,
  MAX_BACKGROUND_ZOOM,
  MIN_BACKGROUND_ZOOM,
} from "@/src/banner/background";

/** The example request in the docs. A test checks that the API accepts it. */
export const EXAMPLE_REQUEST = {
  templateId: "github",
  format: "wide",
  settings: { username: "marhjoh" },
};

/**
 * The example studio link in the docs, also shown as an image URL. A test checks that the studio
 * reads all of it.
 */
export const EXAMPLE_LINK: { templateId: TemplateId; query: Record<string, string> } = {
  templateId: "contribution",
  query: { username: "marhjoh", format: "header", gridColors: "sunset" },
};

const code = (value: unknown) => `\`${typeof value === "string" ? value : JSON.stringify(value)}\``;

/** A Markdown table cell. GitHub's tables split on `|`, even inside code. */
const cell = (text: string) => text.replaceAll("|", "\\|");

/** "`a`, `b` or `c`" */
function oneOf(values: readonly unknown[]): string {
  return listText(values.map(code));
}

/** What a setting accepts, in words. */
function accepts(field: SettingField): string {
  if (field.key === "gridColors") {
    return `the contribution grid's colors, ${oneOf(GRID_COLOR_IDS)}`;
  }
  if (field.key === "gridText") {
    return `letters, digits, spaces and ${code("- . ! ?")}, drawn as pixel letters in the grid. As many as fit its width, about 12; Fill shows fewer, depending on the size`;
  }
  if (field.key === "showContributions") {
    return `${code("true")} keeps the contributions behind ${code("gridText")}, ${code("false")} leaves the grid empty`;
  }
  if (field.key === "year") {
    return `${code(LATEST_YEAR)} (the last 365 days) or a year, e.g. ${code(String(currentYear()))}`;
  }
  switch (field.type) {
    case "select":
      return oneOf(field.options?.map((option) => option.value) ?? []);
    case "toggle":
      return "`true` or `false`";
    case "text":
    case "textarea":
      return `text, at most ${field.maxLength} characters${field.required ? ", not empty" : ""}`;
    case "range":
      return `a number from ${field.min} to ${field.max}`;
    case "backgroundPicker":
      return `the path of a built-in background (see below), e.g. \`/backgrounds/seoul.avif\`, or a public \`https://\` ${linkTypeNamesOf("backgroundImage")} image URL; leave out for none`;
    case "colorPicker":
      return `${oneOf(field.options?.map((option) => option.value) ?? [])}, or a hex color such as \`#ff6600\` (\`%23ff6600\` in a studio link)`;
    case "logoPicker":
      return `a public \`https://\` ${linkTypeNamesOf("logoImage")} image URL; leave out for none`;
    case "photoPicker":
      return `a public \`https://\` ${linkTypeNamesOf("photoImage")} image URL; leave out for none`;
    case "repoMultiSelect":
      return `repository names, comma-separated, at most ${MAX_REPOS} (used when \`repoSource\` is \`selected\`)`;
    case "iconPicker":
      return `[Simple Icons](https://simpleicons.org) slugs, comma-separated, at most ${MAX_ICONS}, e.g. \`typescript, nextdotjs\`; unknown slugs are left out`;
    case "feedLink":
      return "an `https://` RSS or Atom feed link, not empty; the studio turns dev.to, Medium, Hashnode and Substack profile links into feed links";
    case "certificationList":
      return `certifications separated by \`;\`, each as \`name|issuer|year|slug\`, at most ${MAX_CERTIFICATIONS}, e.g. \`Terraform Associate|HashiCorp|2024|hashicorp\`; the year and the [Simple Icons](https://simpleicons.org) slug can be empty, and one needs a name`;
    case "usagePaste":
      return `usage as the studio saves it after a [ccusage](https://github.com/ryoppippi/ccusage) paste, not empty; copy it from a studio link`;
    default:
      return "";
  }
}

/** A timed 429's body as the API sends it (src/api/errorResponses.ts). */
function limitBody(limit: TimedLimit): string {
  return `\`{ "error": ${JSON.stringify(`${LIMIT_TITLES[limit]}.`)}, "limit": "${limit}", "resetAt": "<ISO time>" }\``;
}

/** The year default is set at build time, so the docs say "this year" instead of a number. */
function defaultOf(key: string, value: unknown): string {
  if (key === "year") return "this year";
  return value === undefined || value === "" ? "none" : code(value);
}

export function exportApiDocs(siteUrl: URL): string[] {
  const endpoint = new URL("/api/export", siteUrl).toString();
  const exampleQuery = new URLSearchParams(EXAMPLE_LINK.query);
  const imageUrl = new URL(`/banner/${EXAMPLE_LINK.templateId}.png?${exampleQuery}`, siteUrl);
  const studioUrl = new URL(`${studioPath(EXAMPLE_LINK.templateId)}?${exampleQuery}`, siteUrl);
  const formats = BANNER_FORMAT_IDS.map((key) => {
    const format = BANNER_FORMATS[key];
    return `${code(key)} (${format.label}, ${format.width} × ${format.height}: ${platformNames(format)})`;
  });
  // " (`youtube` as `png`: `1` only)", for the formats that can't take every ratio.
  const limits = BANNER_FORMAT_IDS.flatMap((key) =>
    fileTypesOf(BANNER_FORMATS[key])
      .filter((file) => BANNER_FORMATS[key].maxPixelRatio?.[file])
      .map(
        (file) =>
          `${code(key)} as ${code(file)}: ${oneOf(pixelRatiosOf(BANNER_FORMATS[key], file))} only`,
      ),
  );
  const ratioLimits = limits.length ? ` (${limits.join("; ")})` : "";
  // " (`reddit`: `jpeg` only, under 500 KB)", for the formats that don't take every file type.
  const fileTypeLimits = BANNER_FORMAT_IDS.filter((key) => BANNER_FORMATS[key].fileTypes).map(
    (key) => {
      const { uploadLimit } = BANNER_FORMATS[key];
      const under = uploadLimit ? `, under ${uploadLimit / 1000} KB` : "";
      return `${code(key)}: ${oneOf(fileTypesOf(BANNER_FORMATS[key]))} only${under}`;
    },
  );
  const fileTypeNotes = fileTypeLimits.length ? ` (${fileTypeLimits.join("; ")})` : "";
  return [
    "## Export API",
    "",
    `\`POST ${endpoint}\` with a JSON body returns the banner as an image. No key or sign-in is needed.`,
    "",
    "| Field | Value |",
    "| --- | --- |",
    `| \`templateId\` | ${oneOf(getTemplates().map(({ meta }) => meta.id))} |`,
    `| \`format\` | ${formats.join(", ")} |`,
    "| `settings` | The template's settings (below). Any you leave out use the default; unknown ones are ignored. |",
    `| \`pixelRatio\` | ${oneOf(PIXEL_RATIOS)}, default ${code(DEFAULT_PIXEL_RATIO)}${ratioLimits}: the image is the format's size times this |`,
    `| \`fileType\` | ${oneOf(FILE_TYPES)}, default ${code(DEFAULT_FILE_TYPE)}${fileTypeNotes} |`,
    `| \`uiTheme\` | ${oneOf(THEMES)}, default ${code(DEFAULT_THEME)}: whether the banner's cards and text are light or dark |`,
    "| `transparent` | `true` or `false`, default `false`: leaves out the theme's background color. `png` only, and not with a `backgroundImage`. |",
    "",
    "Example:",
    "",
    "```sh",
    `curl -X POST ${endpoint} \\`,
    '  -H "Content-Type: application/json" \\',
    `  -d '${JSON.stringify(EXAMPLE_REQUEST)}' \\`,
    "  -o banner.png",
    "```",
    "",
    "Responses:",
    "",
    "- `200`: the image (`image/png` or `image/jpeg`).",
    '- `400`: `{ "error": "…", "issues": [{ "path": "settings.username", "message": "Required" }] }`, one issue per field that failed. An image that can\'t be used is a `400` with only an `error`.',
    '- `404`: the GitHub user doesn\'t exist, with `issues: [{ "path": "settings.username", … }]`.',
    "- `413`: the settings are too long to export, such as a very long quote.",
    "- `422`: a latest posts banner whose feed can't be read, with the reason in `error`.",
    `- \`429\`: a rate limit. GitHub's, on banners with GitHub data: ${limitBody("github")}. The daily export quota per IP address: ${limitBody("daily-exports")}. Or the burst limit, 30 per 10 minutes per IP address, with no \`resetAt\`.`,
    "- `500`: the export failed; trying again may work.",
    "",
    "## Studio links",
    "",
    "To give a user a banner they can still adjust, link to the studio with the same settings as query parameters:",
    "",
    `${studioUrl}`,
    "",
    "`format` and the settings below work as in the export API; toggles are `true` or `false`. `backgroundImage` can be a built-in background or an `https://` link, and `logoImage` and `photoImage` an `https://` link; uploaded images can't be linked. Positions are `x,y`, e.g. `contentPosition=100,0`. The studio leaves out values that aren't valid and keeps the rest.",
    "",
    "## Image URLs",
    "",
    "To embed a banner in a README or website, use its image URL: `/banner/<templateId>.png` (or `.jpg`) with a studio link's query. It stays up to date as the GitHub data changes. To get a studio link's image URL, change its path:",
    "",
    `${imageUrl}`,
    "",
    `It also takes \`pixelRatio\` (\`1\` or \`2\`, default \`2\`), \`uiTheme\` and, for \`.png\` without a background image, \`transparent=true\`. Invalid values use the defaults. In Markdown, linked to the studio so a click opens the banner ready to change: \`[![My banner](${imageUrl})](${studioUrl})\`.`,
    "",
    `Images are cached for a day. Each GitHub username, or each banner without one, gets 30 renders a day. Over that, the answer is ${limitBody("banner-images")}. Errors are JSON, as in the export API.`,
    "",
    "## Template settings",
    "",
    "For the export API's `settings`, studio links and image URLs.",
    "",
    'Every template also takes `contentPosition`, `logoPosition`, `creditPosition` and `backgroundPosition`, which the studio sets when the preview is dragged: `{ "x": 0–100, "y": 0–100 }`, where 0 is the left or top and 100 the right or bottom. `contentPosition`, `logoPosition` and `creditPosition` place the content, the logo and the credit in the room left around them inside the banner\'s padding. By default the content follows `alignment` and is centered vertically, the logo is at the top right and the credit at the bottom right. `backgroundPosition` places the background image; by default it\'s centered, or at a built-in background\'s focus.',
    "",
    `\`backgroundZoom\`, from ${code(MIN_BACKGROUND_ZOOM)} to ${code(MAX_BACKGROUND_ZOOM)}, zooms the background in; the default is ${code(MIN_BACKGROUND_ZOOM)}. \`backgroundOpacity\`, from ${code(0)} to ${code(100)} percent, sets how strongly it shows; the default is ${code(DEFAULT_BACKGROUND_OPACITY)}.`,
    "",
    ...getTemplates().flatMap(({ meta, schema, initialSettings }) => {
      const defaults: Readonly<Record<string, unknown>> = initialSettings;
      const rows = schema
        .filter((field) => field.type !== "formatSelect")
        .map(
          (field) =>
            `| \`${field.key}\` | ${cell(`${field.label}: ${accepts(field)}`)} | ${cell(defaultOf(field.key, defaults[field.key]))} |`,
        );
      if (meta.needsUsername) rows.unshift("| `username` | GitHub username, required | |");
      return [
        `### ${meta.title} (\`${meta.id}\`)`,
        "",
        `${meta.description}. Default format: ${code(defaults.format)}.`,
        "",
        "| Setting | Accepts | Default |",
        "| --- | --- | --- |",
        ...rows,
        "",
      ];
    }),
    "### Built-in backgrounds",
    "",
    "For `backgroundImage`:",
    "",
    ...BACKGROUND_PRESETS.map(
      (preset) => `- ${code(preset.src)}: ${preset.label} (${preset.group})`,
    ),
    "",
  ];
}
