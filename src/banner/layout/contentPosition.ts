import { contentBoxOf } from "@/src/banner/layout/fit";
import { BANNER_CREDIT_ATTRIBUTE, BANNER_LOGO_ATTRIBUTE } from "@/src/banner/layout/placement";
import { isDefaultCreditPosition } from "@/src/banner/overlays/credit";
import { isDefaultLogoPosition } from "@/src/banner/overlays/logo";
import { samePosition, type Position } from "@/src/banner/layout/position";
import type { BaseSettings } from "@/src/templates/sharedSchemas";

/** The Alignment setting. It sets the content's x position. */
export const CONTENT_ALIGNS = ["left", "center", "right"] as const;

export type ContentAlign = (typeof CONTENT_ALIGNS)[number];

export const CONTENT_ALIGN_OPTIONS = CONTENT_ALIGNS.map((value) => ({
  label: value[0].toUpperCase() + value.slice(1),
  value,
}));

export const DEFAULT_CONTENT_ALIGN: ContentAlign = "center";

const ALIGN_X: Record<ContentAlign, number> = { left: 0, center: 50, right: 100 };

const MIDDLE = 50;

function defaultContentPosition(settings: BaseSettings): Position {
  return { x: ALIGN_X[settings.alignment], y: MIDDLE };
}

export function contentPositionFromSettings(settings: BaseSettings): Position {
  return settings.contentPosition ?? defaultContentPosition(settings);
}

export function contentFit(settings: BaseSettings) {
  return {
    box: contentBoxOf(settings.format),
    position: contentPositionFromSettings(settings),
    avoid: overlaysToAvoid(settings),
  };
}

/** Only while everything is at its default place. What someone drags stays where they put it. */
function overlaysToAvoid(settings: BaseSettings): string[] {
  if (!isDefaultContentPosition(settings)) return [];
  return [
    ...(settings.logoImage && isDefaultLogoPosition(settings) ? [BANNER_LOGO_ATTRIBUTE] : []),
    ...(settings.creditStyle !== "none" && isDefaultCreditPosition(settings)
      ? [BANNER_CREDIT_ATTRIBUTE]
      : []),
  ];
}

/** The alignment at this x, or undefined when a free drag left the content between them. */
export function alignmentAt(x: number): ContentAlign | undefined {
  return CONTENT_ALIGNS.find((align) => ALIGN_X[align] === x);
}

/**
 * The alignment the sidebar shows as selected. It's undefined unless the content sits at one of the
 * three spots, centered vertically.
 */
export function alignmentShown({ x, y }: Position): ContentAlign | undefined {
  return y === MIDDLE ? alignmentAt(x) : undefined;
}

export function isDefaultContentPosition(settings: BaseSettings): boolean {
  return samePosition(contentPositionFromSettings(settings), defaultContentPosition(settings));
}
