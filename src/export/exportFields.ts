import type { ExportRequest } from "@/src/export/request";
import type { FileType } from "@/src/images/fileTypes";
import { presetBySrc } from "@/src/banner/backgroundPresets";
import { isDataUrl, isHttpsUrl } from "@/src/images/imageSource";
import { DEFAULT_THEME } from "@/src/theme/theme";
import { DURATION_BUCKETS, SERIES } from "@/src/analytics/series";

/**
 * Download and copy are the studio's buttons, and "api" is any other caller of the export API.
 * Image URLs only count renders the CDN didn't serve.
 */
export type ExportSource = "download" | "copy" | "api" | "image-url";

function durationBucket(seconds: number): number {
  return DURATION_BUCKETS.find((bound) => seconds <= bound) ?? DURATION_BUCKETS.at(-1)!;
}

export function exportFields(
  source: ExportSource,
  {
    templateId,
    format,
    uiTheme,
    settings,
    fileType,
    transparent,
  }: ExportRequest & { fileType: FileType },
  seconds: number,
): string[] {
  const fields = [
    SERIES.exports,
    `${SERIES.duration}:${durationBucket(seconds)}`,
    `${SERIES.source}:${source}`,
    `${SERIES.template}:${templateId}`,
    `${SERIES.format}:${format}`,
    `${SERIES.uiTheme}:${uiTheme ?? DEFAULT_THEME}`,
    `${SERIES.background}:${backgroundKind(settings.backgroundImage)}`,
    `${SERIES.credit}:${settings.creditStyle}`,
  ];
  // A copy is always a PNG, so it says nothing about which file type people pick.
  if (source !== "copy") {
    fields.push(`${SERIES.fileType}:${transparent ? "transparent" : fileType}`);
  }
  // Only the templates with a contribution grid have grid colors.
  if ("gridColors" in settings) fields.push(`${SERIES.gridColors}:${settings.gridColors}`);
  return fields;
}

/** A built-in background by its id. Links and uploads are only counted, never stored. */
function backgroundKind(image: string | undefined): string {
  if (!image) return "none";
  if (isDataUrl(image)) return "upload";
  if (isHttpsUrl(image)) return "link";
  return presetBySrc(image)?.id ?? "other";
}
