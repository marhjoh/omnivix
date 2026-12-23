import { isRepoSelection } from "@/src/templates/repos/repoSelection";
import { isIconSelection } from "@/src/icons/iconSelection";
import { BANNER_PLATFORMS, normalizeBannerFormat } from "@/src/banner/formats";
import { templateRegistry } from "@/src/templates/registry";
import type {
  BannerSettings,
  SettingField,
  StudioSettings,
  TemplateId,
} from "@/src/templates/types";
import { GRID_COLOR_IDS } from "@/src/banner/contribution-grid/gridColors";
import { oneOfOr } from "@/src/lib/isOneOf";
import { presetBySrc } from "@/src/banner/backgroundPresets";
import { MAX_BACKGROUND_ZOOM, MIN_BACKGROUND_ZOOM } from "@/src/banner/background";
import { isTextColor } from "@/src/banner/textColors";
import { clampPosition, isPosition } from "@/src/banner/layout/position";
import { isHttpsUrl } from "@/src/images/imageSource";
import { isContributionYear } from "@/src/github/contributionYear";
import { isAiUsage } from "@/src/templates/ai-usage/aiUsage";
import { isCertifications } from "@/src/templates/certifications/certifications";
import { isFeedLink } from "@/src/feeds/feed";

/**
 * Each image setting with the settings that belong to that image. A background's position goes
 * when the background changes. Its zoom and opacity, and the logo's position and size, stay for the
 * next image.
 */
export const IMAGE_SETTINGS: Record<string, readonly string[]> = {
  backgroundImage: ["backgroundPosition"],
  logoImage: [],
  photoImage: [],
};

/** True for an https link or a built-in background. Uploads can't be saved or linked. */
export function isSavableImage(key: string, value: unknown): value is string {
  if (typeof value !== "string") return false;
  return isHttpsUrl(value) || (key === "backgroundImage" && !!presetBySrc(value));
}

/** Removes the settings that belong to image setting `key`, such as a background's position. */
export function removeImageSettings(settings: Record<string, unknown>, key: string): void {
  for (const related of IMAGE_SETTINGS[key] ?? []) delete settings[related];
}

/** Removes an image setting and the settings that belong to it, in place. */
export function removeImage(settings: Record<string, unknown>, key: string): void {
  delete settings[key];
  removeImageSettings(settings, key);
}

/** Removes images that can't be saved (uploads), with their settings, in place. */
export function removeUnsavableImages(settings: Record<string, unknown>): void {
  for (const key of Object.keys(IMAGE_SETTINGS)) {
    if (settings[key] !== undefined && !isSavableImage(key, settings[key]))
      removeImage(settings, key);
  }
}

/** Positions set by dragging in the preview. They aren't in the schema, so they're checked here. */
export const POSITION_KEYS = [
  "contentPosition",
  "backgroundPosition",
  "logoPosition",
  "creditPosition",
] as const;

function isNumberFrom(value: unknown, min = -Infinity, max = Infinity): boolean {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

/** True when `value` is one the field's control could have set. */
function fitsField(field: SettingField, value: unknown): boolean {
  switch (field.type) {
    case "toggle":
      return typeof value === "boolean";
    case "range":
      return isNumberFrom(value, field.min, field.max);
    case "colorPicker":
      return isTextColor(value);
    case "repoMultiSelect":
      return typeof value === "string" && isRepoSelection(value);
    case "iconPicker":
      return typeof value === "string" && isIconSelection(value);
    case "feedLink":
      return typeof value === "string" && (value === "" || isFeedLink(value));
    case "certificationList":
      return typeof value === "string" && isCertifications(value);
    case "usagePaste":
      return typeof value === "string" && (value === "" || isAiUsage(value));
    // removeUnsavableImages checks these.
    case "backgroundPicker":
    case "logoPicker":
    case "photoPicker":
      return true;
    default:
      return (
        typeof value === "string" &&
        (!field.options || field.options.some((option) => option.value === value)) &&
        (field.maxLength === undefined || value.length <= field.maxLength) &&
        (!field.normalize || field.normalize(value) === value)
      );
  }
}

/**
 * Applies saved settings over the template defaults. Saved values come from the browser and can be
 * out of date. A value the template doesn't offer falls back to the default.
 */
export function applySavedSettings(
  prev: BannerSettings,
  templateId: TemplateId,
  saved: Record<string, unknown> | null,
  username: string | null,
): StudioSettings {
  const defaults: Readonly<Record<string, unknown>> = prev;
  const merged: Record<string, unknown> = { ...prev, ...saved };
  merged.format = normalizeBannerFormat(merged.format, prev.format);
  for (const field of templateRegistry[templateId].schema) {
    if (!fitsField(field, merged[field.key])) merged[field.key] = defaults[field.key];
  }
  if (!BANNER_PLATFORMS.some((platform) => platform.id === merged.platform)) delete merged.platform;
  if (!isNumberFrom(merged.backgroundZoom, MIN_BACKGROUND_ZOOM, MAX_BACKGROUND_ZOOM)) {
    delete merged.backgroundZoom;
  }
  if (!isNumberFrom(merged.backgroundOpacity, 0, 100)) delete merged.backgroundOpacity;
  if (templateRegistry[templateId].meta.needsUsername) {
    merged.username = username ?? "";
  }
  removeUnsavableImages(merged);
  for (const key of POSITION_KEYS) {
    const position = merged[key];
    if (isPosition(position)) merged[key] = clampPosition(position);
    else delete merged[key];
  }
  // The grid colors field has no options to check because its picker draws the presets itself.
  if ("gridColors" in prev) {
    merged.gridColors = oneOfOr(GRID_COLOR_IDS, merged.gridColors, prev.gridColors);
  }
  // The year's options depend on the account's age, so the field has none to check against.
  if ("year" in prev && !(typeof merged.year === "string" && isContributionYear(merged.year))) {
    merged.year = prev.year;
  }
  // Every setting is checked above, so they fit the template's settings type.
  return merged as StudioSettings;
}
