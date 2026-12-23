export const BANNER_FONTS = [
  "inter",
  "dm-sans",
  "space-grotesk",
  "outfit",
  "source-serif",
  "playfair-display",
  "fraunces",
  "roboto-slab",
  "jetbrains-mono",
  "fira-code",
  "caveat",
] as const;

export const FONT_STYLES = [
  "regular",
  "italic",
  "semibold",
  "semibold-italic",
  "bold",
  "bold-italic",
] as const;

export type BannerFont = (typeof BANNER_FONTS)[number];
export type FontStyle = (typeof FONT_STYLES)[number];

/**
 * The banner fonts, loaded in app/fonts.ts. Text is sized by `xHeight`, the lowercase height, so
 * every font looks the same size. Serifs and Caveat use a smaller value so their tall capitals stay
 * in scale. Monospace fonts do too, because they're wide.
 */
export const FONTS: Record<
  BannerFont,
  {
    label: string;
    variable: string;
    fallback: string;
    /** "same" when the family has the italic, or the CSS variable of a separate italic font. */
    italic: "none" | "same" | `--${string}`;
    letterSpacing: string;
    xHeight: number;
  }
> = {
  inter: {
    label: "Inter",
    variable: "--font-inter",
    fallback: "sans-serif",
    italic: "--font-inter-italic",
    letterSpacing: "-0.02em",
    xHeight: 0.55,
  },
  "dm-sans": {
    label: "DM Sans",
    variable: "--font-dm-sans",
    fallback: "sans-serif",
    italic: "same",
    letterSpacing: "-0.02em",
    xHeight: 0.55,
  },
  "space-grotesk": {
    label: "Space Grotesk",
    variable: "--font-space-grotesk",
    fallback: "sans-serif",
    italic: "none",
    letterSpacing: "-0.02em",
    xHeight: 0.55,
  },
  outfit: {
    label: "Outfit",
    variable: "--font-outfit",
    fallback: "sans-serif",
    italic: "none",
    letterSpacing: "-0.01em",
    xHeight: 0.55,
  },
  "source-serif": {
    label: "Source Serif",
    variable: "--font-source-serif",
    fallback: "serif",
    italic: "same",
    letterSpacing: "-0.01em",
    xHeight: 0.53,
  },
  "playfair-display": {
    label: "Playfair Display",
    variable: "--font-playfair-display",
    fallback: "serif",
    italic: "same",
    letterSpacing: "0em",
    xHeight: 0.53,
  },
  fraunces: {
    label: "Fraunces",
    variable: "--font-fraunces",
    fallback: "serif",
    italic: "same",
    letterSpacing: "-0.01em",
    xHeight: 0.52,
  },
  "roboto-slab": {
    label: "Roboto Slab",
    variable: "--font-roboto-slab",
    fallback: "serif",
    italic: "none",
    letterSpacing: "-0.01em",
    xHeight: 0.55,
  },
  "jetbrains-mono": {
    label: "JetBrains Mono",
    variable: "--font-jetbrains-mono",
    fallback: "monospace",
    italic: "same",
    letterSpacing: "-0.02em",
    xHeight: 0.46,
  },
  "fira-code": {
    label: "Fira Code",
    variable: "--font-fira-code",
    fallback: "monospace",
    italic: "none",
    letterSpacing: "-0.02em",
    xHeight: 0.46,
  },
  caveat: {
    label: "Caveat",
    variable: "--font-caveat",
    fallback: "cursive",
    italic: "none",
    letterSpacing: "0em",
    xHeight: 0.52,
  },
};

/** Each style's weight, and the upright style an italic one becomes in a font without italics. */
export const FONT_STYLE: Record<
  FontStyle,
  { label: string; weight: number; italic: boolean; upright: FontStyle }
> = {
  regular: { label: "Regular", weight: 400, italic: false, upright: "regular" },
  italic: { label: "Italic", weight: 400, italic: true, upright: "regular" },
  semibold: { label: "Semibold", weight: 600, italic: false, upright: "semibold" },
  "semibold-italic": { label: "Semibold italic", weight: 600, italic: true, upright: "semibold" },
  bold: { label: "Bold", weight: 700, italic: false, upright: "bold" },
  "bold-italic": { label: "Bold italic", weight: 700, italic: true, upright: "bold" },
};

export const FONT_OPTIONS = BANNER_FONTS.map((value) => ({
  label: FONTS[value].label,
  value,
}));
export const FONT_STYLE_OPTIONS = FONT_STYLES.map((value) => ({
  label: FONT_STYLE[value].label,
  value,
}));

export function fontFamily(font: BannerFont, italic = false): string {
  const { variable, fallback, italic: italicFont } = FONTS[font];
  const name = italic && italicFont !== "none" && italicFont !== "same" ? italicFont : variable;
  return `var(${name}), ${fallback}`;
}

/** A font style's CSS in a font, for showing it in its own look. */
export function fontStyleCss(font: BannerFont, fontStyle: FontStyle) {
  const { weight, italic } = FONT_STYLE[fontStyleShown(font, fontStyle)];
  return {
    fontFamily: fontFamily(font, italic),
    fontWeight: weight,
    fontStyle: italic ? "italic" : "normal",
  } as const;
}

/** The font styles a font has: only the upright ones for a font without an italic. */
export function fontStyleOptions(font: BannerFont) {
  const hasItalic = FONTS[font].italic !== "none";
  return FONT_STYLE_OPTIONS.filter(({ value }) => hasItalic || !FONT_STYLE[value].italic);
}

/** The font style as the font shows it: upright when the font has no italic. */
export function fontStyleShown(font: BannerFont, fontStyle: FontStyle): FontStyle {
  return FONTS[font].italic === "none" ? FONT_STYLE[fontStyle].upright : fontStyle;
}
