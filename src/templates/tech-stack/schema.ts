import "server-only";
import { Schema } from "effect";
import { MAX_ICONS_PER_ROW, MIN_ICONS_PER_ROW } from "@/src/templates/tech-stack/techStack";
import { flag, numberBetween, requiredText } from "@/src/server/schemaFields";
import { bannerFields, contentSize, iconSelection } from "@/src/templates/sharedSchemas";

export const techStackSchema = Schema.Struct({
  ...bannerFields,
  contentSize,
  icons: requiredText.check(iconSelection),
  iconsPerRow: numberBetween(MIN_ICONS_PER_ROW, MAX_ICONS_PER_ROW),
  showNames: flag,
  showIconColors: flag,
});
