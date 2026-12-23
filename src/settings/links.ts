import { templateRegistry } from "@/src/templates/registry";
import type { BannerSettings, TemplateId } from "@/src/templates/types";
import { IMAGE_SETTINGS, isSavableImage, POSITION_KEYS } from "@/src/settings/savedSettings";
import { isPosition } from "@/src/banner/layout/position";
import { FILE_TYPE_DETAILS, IMAGE_URL_PIXEL_RATIO, type PixelRatio } from "@/src/images/fileTypes";
import { DOWNLOAD_FILE_TYPE_DETAILS, type DownloadFileType } from "@/src/banner/downloadFileTypes";
import { DEFAULT_THEME, type Theme } from "@/src/theme/theme";

export function studioPath(templateId: TemplateId): string {
  return `/studio/${templateId}`;
}

/** Keeps `,` `/` `:` unescaped, so positions and image links stay readable. */
function withQuery(url: string, params: URLSearchParams): string {
  const search = params.toString().replace(/%2C|%2F|%3A/g, decodeURIComponent);
  return search ? `${url}?${search}` : url;
}

/**
 * Builds the query of a studio link or image URL for a banner's settings. `parseLinkSettings` reads it.
 * Only values that differ from the template defaults go in, to keep it short. Returns null when an
 * image is an upload, because uploads can't go in a link.
 */
export function linkQuery(
  templateId: TemplateId,
  settings: BannerSettings,
): URLSearchParams | null {
  const { schema, initialSettings, meta } = templateRegistry[templateId];
  const values: Readonly<Record<string, unknown>> = settings;
  const defaults: Readonly<Record<string, unknown>> = initialSettings;
  const keys = [
    ...(meta.needsUsername ? ["username"] : []),
    ...schema.map((field) => field.key),
    ...POSITION_KEYS,
    "backgroundZoom",
    "backgroundOpacity",
  ];
  const query = new URLSearchParams();
  for (const key of keys) {
    const value = values[key];
    if (value === undefined || value === defaults[key]) continue;
    if (key in IMAGE_SETTINGS && !isSavableImage(key, value)) return null;
    query.set(key, isPosition(value) ? `${value.x},${value.y}` : String(value));
  }
  return query;
}

/**
 * The banner's image URL, e.g. `https://…/banner/github.png?username=octocat`. Leaves out
 * the pixel ratio, theme and transparency when they're the route's defaults.
 */
export function bannerImageUrl(
  origin: string,
  templateId: TemplateId,
  query: URLSearchParams,
  {
    fileType,
    pixelRatio,
    uiTheme,
  }: { fileType: DownloadFileType; pixelRatio: PixelRatio; uiTheme: Theme },
): string {
  const { file, transparent } = DOWNLOAD_FILE_TYPE_DETAILS[fileType];
  const params = new URLSearchParams(query);
  if (pixelRatio < IMAGE_URL_PIXEL_RATIO) params.set("pixelRatio", String(pixelRatio));
  if (uiTheme !== DEFAULT_THEME) params.set("uiTheme", uiTheme);
  if (transparent) params.set("transparent", "true");
  return withQuery(`${origin}/banner/${templateId}.${FILE_TYPE_DETAILS[file].extension}`, params);
}

/** The studio link that opens the banner with these settings, ready to change. */
export function studioUrl(origin: string, templateId: TemplateId, query: URLSearchParams): string {
  return withQuery(`${origin}${studioPath(templateId)}`, query);
}
