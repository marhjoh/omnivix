import { BACKGROUND_PRESETS } from "@/src/banner/backgroundPresets";
import { GRID_COLOR_PRESETS } from "@/src/banner/contribution-grid/gridColors";
import type { TimedLimit } from "@/src/api/apiError";
import { BANNER_FORMAT_IDS, BANNER_FORMATS, platformNames } from "@/src/banner/formats";
import { isOneOf } from "@/src/lib/isOneOf";
import { isTemplateId, templateRegistry } from "@/src/templates/registry";
import { SERIES } from "@/src/analytics/series";

const LIMIT_LABELS: Record<string, string> = {
  "daily-exports": "Daily exports, per IP",
  "banner-images": "Image URLs, per banner",
  requests: "GitHub and feed routes, per IP",
  github: "GitHub's own limit",
} satisfies Record<TimedLimit, string>;

const SOURCE_LABELS: Record<string, string> = {
  download: "Download or copy",
  "image-url": "Image URL",
};

const COUNTRY_NAMES = new Intl.DisplayNames(["en-US"], { type: "region" });

function capitalized(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const LABELS: Record<string, (value: string) => string> = {
  [SERIES.page]: (value) => {
    const templateId = value.replace("/studio/", "");
    if (value === "/") return "Landing page";
    return isTemplateId(templateId) ? `${templateRegistry[templateId].meta.title} studio` : value;
  },
  [SERIES.referrer]: (value) => (value === "direct" ? "Direct or unknown" : value),
  [SERIES.country]: (value) => COUNTRY_NAMES.of(value) ?? value,
  [SERIES.device]: capitalized,
  [SERIES.source]: (value) => SOURCE_LABELS[value] ?? value,
  [SERIES.template]: (value) => (isTemplateId(value) ? templateRegistry[value].meta.title : value),
  [SERIES.format]: (value) =>
    isOneOf(BANNER_FORMAT_IDS, value)
      ? `${platformNames(BANNER_FORMATS[value])} (${BANNER_FORMATS[value].label})`
      : value,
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
  [SERIES.limits]: (value) => LIMIT_LABELS[value] ?? value,
};

/** How a counter's value reads on the dashboard, like "Norway" for `NO`. */
export function valueLabel(series: string, value: string): string {
  if (value === "unknown") return "Unknown";
  return LABELS[series]?.(value) ?? value;
}
