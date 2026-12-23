import type { ContentSize } from "@/src/banner/layout/contentSize";
import { placedItem, type PlacedItem } from "@/src/banner/layout/placement";
import { samePosition, type Position } from "@/src/banner/layout/position";
import type { BaseSettings } from "@/src/templates/sharedSchemas";

export const DEFAULT_LOGO_SIZE: ContentSize = "m";

/** Top right, because LinkedIn and X cover the lower left with the profile photo. */
const DEFAULT_LOGO_POSITION: Position = { x: 100, y: 0 };

/** The logo's height as a share of the safe area's height. */
const LOGO_HEIGHT: Record<ContentSize, number> = {
  xs: 0.08,
  s: 0.11,
  m: 0.15,
  l: 0.2,
  xl: 0.26,
};

export interface BannerLogo extends PlacedItem {
  src: string;
}

export function logoPositionFromSettings(settings: BaseSettings): Position {
  return settings.logoPosition ?? DEFAULT_LOGO_POSITION;
}

export function isDefaultLogoPosition(settings: BaseSettings): boolean {
  return samePosition(logoPositionFromSettings(settings), DEFAULT_LOGO_POSITION);
}

export function logoFromSettings(settings: BaseSettings): BannerLogo | undefined {
  const src = settings.logoImage;
  if (!src) return undefined;
  return {
    src,
    ...placedItem(
      settings.format,
      logoPositionFromSettings(settings),
      LOGO_HEIGHT[settings.logoSize],
    ),
  };
}
