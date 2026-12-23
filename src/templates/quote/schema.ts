import "server-only";
import { Schema } from "effect";
import {
  AUTHOR_MAX_LENGTH,
  AUTHOR_PREFIXES,
  QUOTE_MARKS,
  QUOTE_MAX_LENGTH,
} from "@/src/templates/quote/quoteStyle";
import { FONT_STYLES, BANNER_FONTS } from "@/src/banner/fonts";
import { oneOf, requiredText, text, textUpTo } from "@/src/server/schemaFields";
import { bannerFields, contentSize, textColor } from "@/src/templates/sharedSchemas";

export const quoteSchema = Schema.Struct({
  ...bannerFields,
  quote: requiredText.check(textUpTo(QUOTE_MAX_LENGTH)),
  author: text.check(textUpTo(AUTHOR_MAX_LENGTH)),
  contentSize,
  font: oneOf(BANNER_FONTS),
  fontStyle: oneOf(FONT_STYLES),
  quoteMarks: oneOf(QUOTE_MARKS),
  quoteColor: textColor,
  markColor: textColor,
  authorColor: textColor,
  authorPrefix: oneOf(AUTHOR_PREFIXES),
  authorSize: contentSize,
});
