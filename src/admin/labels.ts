import { BACKGROUND_PRESETS } from "@/src/banner/backgroundPresets";
import { GRID_COLOR_PRESETS } from "@/src/banner/contribution-grid/gridColors";
import type { RefusalReason } from "@/src/analytics/series";
import type { TimedLimit } from "@/src/api/apiError";
import { BANNER_FORMAT_IDS, BANNER_FORMATS, type BannerFormat } from "@/src/banner/formats";
import { isOneOf } from "@/src/lib/isOneOf";
import { isTemplateId, templateRegistry } from "@/src/templates/registry";
import { SERIES } from "@/src/analytics/series";

const LIMIT_LABELS: Record<string, string> = {
  "daily-exports": "Daily exports, per IP",
  "banner-images": "Image URLs, per banner",
  requests: "GitHub and feed routes, per IP",
  github: "GitHub's own limit",
} satisfies Record<TimedLimit, string>;

const REFUSAL_LABELS: Record<string, string> = {
  invalid: "Invalid settings",
  image: "Image link can't be used",
  "github-user": "Unknown GitHub user",
  feed: "Feed can't be read",
  "too-long": "Settings too long",
} satisfies Record<RefusalReason, string>;

const SOURCE_LABELS: Record<string, string> = {
  download: "Download",
  copy: "Copy",
  api: "API",
  "image-url": "Image URL",
};

const COUNTRY_NAMES = new Intl.DisplayNames(["en-US"], { type: "region" });

function capitalized(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** The shape and the size, since two formats are 3:1. */
function formatLabel({ label, width, height }: BannerFormat): string {
  return `${label} (${width} × ${height})`;
}

const LABELS: Record<string, (value: string) => string> = {
  [SERIES.referrer]: (value) => (value === "direct" ? "Direct or unknown" : value),
  [SERIES.country]: (value) => COUNTRY_NAMES.of(value) ?? value,
  [SERIES.device]: capitalized,
  [SERIES.source]: (value) => SOURCE_LABELS[value] ?? value,
  [SERIES.template]: (value) => (isTemplateId(value) ? templateRegistry[value].meta.title : value),
  [SERIES.format]: (value) =>
    isOneOf(BANNER_FORMAT_IDS, value) ? formatLabel(BANNER_FORMATS[value]) : value,
  [SERIES.fileType]: (value) =>
    ({ png: "PNG", jpeg: "JPEG", transparent: "Transparent PNG" })[value] ?? value,
  [SERIES.uiTheme]: capitalized,
  [SERIES.credit]: capitalized,
  [SERIES.gridColors]: (value) =>
    GRID_COLOR_PRESETS.find((preset) => preset.id === value)?.label ?? value,
  [SERIES.background]: (value) =>
    ({ none: "None", upload: "Upload", link: "Link", other: "Other" })[value] ??
    BACKGROUND_PRESETS.find((preset) => preset.id === value)?.label ??
    value,
  [SERIES.refused]: (value) => REFUSAL_LABELS[value] ?? value,
  [SERIES.limits]: (value) => LIMIT_LABELS[value] ?? value,
};

/** The flag emoji of a two-letter country code. Other values, like "unknown", have none. */
export function countryFlag(code: string): string | undefined {
  if (!/^[A-Z]{2}$/.test(code)) return undefined;
  // A flag is its two letters as regional indicator symbols, which start at U+1F1E6 for A.
  return String.fromCodePoint(...[...code].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65));
}

/** How a counter's value reads on the dashboard, like "Norway" for `NO`. */
export function valueLabel(series: string, value: string): string {
  if (value === "unknown") return "Unknown";
  return LABELS[series]?.(value) ?? value;
}
