import { CONTENT_SIZE_OPTIONS } from "@/src/banner/layout/contentSize";
import type { TemplateDefinition } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";
import {
  AUTHOR_MAX_LENGTH,
  AUTHOR_PREFIX_OPTIONS,
  DEFAULT_QUOTE_STYLE,
  QUOTE_MARKS_OPTIONS,
  QUOTE_MAX_LENGTH,
} from "@/src/templates/quote/quoteStyle";
import { TEXT_COLOR_OPTIONS } from "@/src/banner/textColors";
import { FONT_OPTIONS, FONT_STYLE_OPTIONS } from "@/src/banner/fonts";
import {
  alignmentField,
  backgroundField,
  bannerInitialSettings,
  contentSizeField,
  overlayFields,
  formatField,
} from "@/src/templates/sharedFields";

export const quoteDefinition: TemplateDefinition<TemplateSettings["quote"]> = {
  meta: {
    id: "quote",
    title: "Quote Banner",
    description: "Your favorite quote",
    needsUsername: false,
    githubData: [],
  },
  highlights: ["author", "font", "quoteMarks", "quoteColor"],
  schema: [
    formatField,
    backgroundField,
    alignmentField,
    { ...contentSizeField, label: "Quote size" },
    { key: "font", label: "Font", type: "select", options: FONT_OPTIONS },
    { key: "fontStyle", label: "Font style", type: "select", options: FONT_STYLE_OPTIONS },
    { key: "quoteMarks", label: "Quote marks", type: "select", options: QUOTE_MARKS_OPTIONS },
    { key: "quoteColor", label: "Quote color", type: "colorPicker", options: TEXT_COLOR_OPTIONS },
    { key: "markColor", label: "Mark color", type: "colorPicker", options: TEXT_COLOR_OPTIONS },
    {
      key: "authorColor",
      label: "Author color",
      type: "colorPicker",
      options: TEXT_COLOR_OPTIONS,
    },
    {
      key: "quote",
      label: "Quote text",
      type: "textarea",
      required: true,
      maxLength: QUOTE_MAX_LENGTH,
    },
    { key: "author", label: "Author", type: "text", maxLength: AUTHOR_MAX_LENGTH },
    { key: "authorPrefix", label: "Author prefix", type: "select", options: AUTHOR_PREFIX_OPTIONS },
    { key: "authorSize", label: "Author size", type: "select", options: CONTENT_SIZE_OPTIONS },
    ...overlayFields,
  ],
  initialSettings: {
    ...bannerInitialSettings,
    ...DEFAULT_QUOTE_STYLE,
    authorSize: "m",
    quote: "Build once, ship everywhere.",
    author: "Omnivix",
    contentSize: "m",
  },
};
