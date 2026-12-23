import "server-only";
import { Schema } from "effect";
import { isAiUsage } from "@/src/templates/ai-usage/aiUsage";
import { flag, requiredText } from "@/src/server/schemaFields";
import { bannerFields, contentSize, gridStyleFields } from "@/src/templates/sharedSchemas";

/** Empty until something is pasted. An empty value only gets "Required". */
const aiUsage = requiredText.check(
  Schema.makeFilter((value: string) => value === "" || isAiUsage(value), {
    message: "Must be usage as the studio saves it",
  }),
);

export const aiUsageSchema = Schema.Struct({
  ...bannerFields,
  ...gridStyleFields,
  contentSize,
  usage: aiUsage,
  showTokenCount: flag,
  showCost: flag,
  showActiveDays: flag,
  showCurrentStreak: flag,
  showLongestStreak: flag,
  showHeatmap: flag,
  showModels: flag,
  showAgents: flag,
  showIconColors: flag,
});
