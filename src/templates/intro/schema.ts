import "server-only";
import { Schema } from "effect";
import {
  HEADLINE_MAX_LENGTH,
  LINK_MAX_LENGTH,
  NAME_MAX_LENGTH,
  TAGLINE_MAX_LENGTH,
} from "@/src/templates/intro/intro";
import { flag, requiredText, text, textUpTo } from "@/src/server/schemaFields";
import { bannerFields, contentSize, iconSelection } from "@/src/templates/sharedSchemas";

const link = text.check(textUpTo(LINK_MAX_LENGTH));

export const introSchema = Schema.Struct({
  ...bannerFields,
  contentSize,
  name: requiredText.check(textUpTo(NAME_MAX_LENGTH)),
  headline: text.check(textUpTo(HEADLINE_MAX_LENGTH)),
  tagline: text.check(textUpTo(TAGLINE_MAX_LENGTH)),
  photoImage: Schema.optional(text),
  github: link,
  linkedin: link,
  x: link,
  website: link,
  email: link,
  icons: text.check(iconSelection),
  showHeadline: flag,
  showLinks: flag,
  showIcons: flag,
  showIconColors: flag,
});
