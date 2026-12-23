import { backgroundFromSettings, DEFAULT_BACKGROUND_OPACITY } from "@/src/banner/background";
import { placedItem, type PlacedItem } from "@/src/banner/layout/placement";
import { samePosition, type Position } from "@/src/banner/layout/position";
import { SITE_LINKS } from "@/src/lib/siteConfig";
import { linkText } from "@/src/lib/text";
import { clamp } from "@/src/lib/math";
import type { BaseSettings } from "@/src/templates/sharedSchemas";

/**
 * A small "made with Omnivix" mark on the banner. It's the only way an uploaded banner can point
 * back here, since no platform makes a banner clickable.
 */

/** "chip" sits in a frosted pill. "stacked" puts a small label above the mark. */
export const CREDIT_STYLES = ["none", "chip", "stacked"] as const;

export type CreditStyle = (typeof CREDIT_STYLES)[number];

export const CREDIT_STYLE_OPTIONS: Array<{ label: string; value: CreditStyle }> = [
  { label: "None", value: "none" },
  { label: "Chip", value: "chip" },
  { label: "Stacked", value: "stacked" },
];

/** What the credit shows after "made with". */
export const CREDIT_CONTENTS = ["logo", "site", "repo"] as const;

export type CreditContent = (typeof CREDIT_CONTENTS)[number];

export const CREDIT_CONTENT_OPTIONS: Array<{ label: string; value: CreditContent }> = [
  { label: "Logo", value: "logo" },
  { label: "Site", value: "site" },
  { label: "Repo", value: "repo" },
];

/** The text after the icon, for the site and the repo. */
export const CREDIT_TEXT: Record<Exclude<CreditContent, "logo">, string> = {
  site: linkText(SITE_LINKS.site),
  repo: new URL(SITE_LINKS.repo).pathname.slice(1),
};

export const DEFAULT_CREDIT_STYLE: CreditStyle = "none";

export const DEFAULT_CREDIT_CONTENT: CreditContent = "logo";

/** Bottom right, because the logo has the top right and LinkedIn and X cover the lower left. */
const DEFAULT_CREDIT_POSITION: Position = { x: 100, y: 100 };

/** The credit's font size as a share of the safe area's height. */
const CREDIT_HEIGHT = 0.05;

/** `height` is the font size of the mark's text. */
export interface BannerCredit extends PlacedItem {
  style: Exclude<CreditStyle, "none">;
  content: CreditContent;
  /**
   * How strongly the stacked credit hazes the photo behind it, from 0 to 1. Photos at the default
   * opacity or less get none, because the banner's base color already shows through them.
   */
  haze: number;
}

function creditPositionFromSettings(settings: BaseSettings): Position {
  return settings.creditPosition ?? DEFAULT_CREDIT_POSITION;
}

export function isDefaultCreditPosition(settings: BaseSettings): boolean {
  return samePosition(creditPositionFromSettings(settings), DEFAULT_CREDIT_POSITION);
}

function hazeOf(settings: BaseSettings): number {
  const opacity = backgroundFromSettings(settings)?.opacity ?? 0;
  return clamp((opacity - DEFAULT_BACKGROUND_OPACITY) / (100 - DEFAULT_BACKGROUND_OPACITY), 0, 1);
}

export function creditFromSettings(settings: BaseSettings): BannerCredit | undefined {
  if (settings.creditStyle === "none") return undefined;
  return {
    style: settings.creditStyle,
    content: settings.creditContent,
    haze: hazeOf(settings),
    ...placedItem(settings.format, creditPositionFromSettings(settings), CREDIT_HEIGHT),
  };
}
