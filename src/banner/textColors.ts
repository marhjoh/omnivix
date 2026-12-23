import { isOneOf } from "@/src/lib/isOneOf";
import type { Theme } from "@/src/theme/theme";

const TEXT_COLORS = [
  "default",
  "gray",
  "red",
  "orange",
  "amber",
  "green",
  "teal",
  "cyan",
  "blue",
  "indigo",
  "violet",
  "fuchsia",
  "pink",
] as const;

type TextColor = (typeof TEXT_COLORS)[number];

/**
 * Each color has a deeper shade for light banners and a brighter one for dark. Both meet 3:1
 * contrast, the minimum for large text. textColors.test.ts checks this.
 */
export const PALETTE: Record<
  Exclude<TextColor, "default">,
  { label: string; light: string; dark: string }
> = {
  gray: { label: "Gray", light: "#6b7280", dark: "#9ca3af" },
  red: { label: "Red", light: "#dc2626", dark: "#f87171" },
  orange: { label: "Orange", light: "#c2410c", dark: "#fb923c" },
  amber: { label: "Amber", light: "#b45309", dark: "#fbbf24" },
  green: { label: "Green", light: "#15803d", dark: "#4ade80" },
  teal: { label: "Teal", light: "#0f766e", dark: "#2dd4bf" },
  cyan: { label: "Cyan", light: "#0e7490", dark: "#22d3ee" },
  blue: { label: "Blue", light: "#2563eb", dark: "#60a5fa" },
  indigo: { label: "Indigo", light: "#4f46e5", dark: "#818cf8" },
  violet: { label: "Violet", light: "#7c3aed", dark: "#a78bfa" },
  fuchsia: { label: "Fuchsia", light: "#c026d3", dark: "#e879f9" },
  pink: { label: "Pink", light: "#db2777", dark: "#f472b6" },
};

/** A hand-picked hex color. It's used as is in both themes. */
const CUSTOM_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

export function isCustomColor(value: unknown): value is string {
  return typeof value === "string" && CUSTOM_COLOR_PATTERN.test(value);
}

export function isTextColor(value: unknown): boolean {
  return isOneOf(TEXT_COLORS, value) || isCustomColor(value);
}

export const TEXT_COLOR_OPTIONS = TEXT_COLORS.map((value) => ({
  label: value === "default" ? "Default" : PALETTE[value].label,
  value,
}));

/** The color to draw with, or undefined for Default (the banner's text color). */
export function colorValue(color: unknown, uiTheme: Theme): string | undefined {
  if (isCustomColor(color)) return color;
  if (!isOneOf(TEXT_COLORS, color) || color === "default") return undefined;
  return PALETTE[color][uiTheme];
}
