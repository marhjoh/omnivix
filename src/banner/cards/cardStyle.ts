import type { CSSProperties } from "react";
import type { BannerUiChrome } from "@/src/theme/theme";

/** The frame of the repos and stats banners' cards and the terminal banner's window. Padding and layout are up to each card. */
export function cardStyle(chrome: BannerUiChrome): CSSProperties {
  return {
    border: `1px solid ${chrome.cardBorder}`,
    borderRadius: 10,
    background: chrome.cardBg,
    color: chrome.cardText,
    boxShadow: chrome.cardShadow,
    boxSizing: "border-box",
  };
}
