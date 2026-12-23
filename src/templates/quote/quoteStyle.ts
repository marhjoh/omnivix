import type { Theme } from "@/src/theme/theme";
import type { TemplateSettings } from "@/src/templates/schemas";
import { fontFamily, FONT_STYLE, FONTS, fontStyleShown } from "@/src/banner/fonts";
import { colorValue } from "@/src/banner/textColors";

/** The length of an X post. It still reads on the 4:1 banner at the smallest text size. */
export const QUOTE_MAX_LENGTH = 280;
export const AUTHOR_MAX_LENGTH = 60;

export const QUOTE_MARKS = [
  "curly",
  "single",
  "guillemets",
  "low-high",
  "straight",
  "large-above",
  "large-beside",
  "large-behind",
  "bar",
  "none",
] as const;

export const AUTHOR_PREFIXES = ["em-dash", "en-dash", "tilde", "none"] as const;

export type QuoteMarks = (typeof QUOTE_MARKS)[number];

type AuthorPrefix = (typeof AUTHOR_PREFIXES)[number];

export const DEFAULT_QUOTE_STYLE = {
  font: "inter",
  fontStyle: "bold",
  quoteMarks: "curly",
  quoteColor: "default",
  markColor: "default",
  authorColor: "default",
  authorPrefix: "em-dash",
} as const;

/** `text` holds the opening and closing marks for the styles that wrap the text. */
const MARKS: Record<QuoteMarks, { label: string; text?: readonly [string, string] }> = {
  curly: { label: "Curly", text: ["“", "”"] },
  single: { label: "Single", text: ["‘", "’"] },
  guillemets: { label: "Guillemets", text: ["«", "»"] },
  "low-high": { label: "Low-high", text: ["„", "“"] },
  straight: { label: "Straight", text: ['"', '"'] },
  "large-above": { label: "Large above" },
  "large-beside": { label: "Large beside" },
  "large-behind": { label: "Large behind" },
  bar: { label: "Bar" },
  none: { label: "None" },
};

const AUTHOR_PREFIX: Record<AuthorPrefix, { label: string; text: string }> = {
  "em-dash": { label: "Em dash", text: "— " },
  "en-dash": { label: "En dash", text: "– " },
  tilde: { label: "Tilde", text: "~ " },
  none: { label: "None", text: "" },
};

export const QUOTE_MARKS_OPTIONS = QUOTE_MARKS.map((value) => ({
  label: MARKS[value].label,
  value,
}));
export const AUTHOR_PREFIX_OPTIONS = AUTHOR_PREFIXES.map((value) => ({
  label: AUTHOR_PREFIX[value].label,
  value,
  symbol: AUTHOR_PREFIX[value].text.trim(),
}));

/** Large marks always use Source Serif for the classic shape, whatever the quote's font. */
export const LARGE_MARK_FONT_FAMILY = fontFamily("source-serif");

/** The marks set around the text in a style, if it has them (for previews). */
export function textMarksOf(marks: QuoteMarks): readonly [string, string] | undefined {
  return MARKS[marks].text;
}

export function quoteStyleFromSettings(settings: TemplateSettings["quote"], uiTheme: Theme) {
  const { font, quoteMarks: marks } = settings;
  const style = FONT_STYLE[fontStyleShown(font, settings.fontStyle)];
  const color = colorValue(settings.quoteColor, uiTheme);
  return {
    fontFamily: fontFamily(font, style.italic),
    authorFontFamily: fontFamily(font),
    fontWeight: style.weight,
    fontStyle: style.italic ? "italic" : "normal",
    letterSpacing: FONTS[font].letterSpacing,
    xHeight: FONTS[font].xHeight,
    marks,
    textMarks: textMarksOf(marks),
    color,
    markColor: colorValue(settings.markColor, uiTheme) ?? color,
    authorColor: colorValue(settings.authorColor, uiTheme),
    authorPrefix: AUTHOR_PREFIX[settings.authorPrefix].text,
  };
}
