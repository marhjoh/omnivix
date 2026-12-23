import "server-only";
import { Result, Schema } from "effect";
import { fieldIssues, type FieldIssue } from "@/src/server/schemaFields";
import type { TemplateId } from "@/src/templates/types";
import { githubSchema } from "@/src/templates/github/schema";
import { reposSchema } from "@/src/templates/repos/schema";
import { statsSchema } from "@/src/templates/stats/schema";
import { techStackSchema } from "@/src/templates/tech-stack/schema";
import { introSchema } from "@/src/templates/intro/schema";
import { terminalSchema } from "@/src/templates/terminal/schema";
import { aiUsageSchema } from "@/src/templates/ai-usage/schema";
import { certificationsSchema } from "@/src/templates/certifications/schema";
import { latestPostsSchema } from "@/src/templates/latest-posts/schema";
import { contributionSchema } from "@/src/templates/contribution/schema";
import { quoteSchema } from "@/src/templates/quote/schema";

// Validates settings from the export API and studio links. The input always starts from the
// template's `initialSettings`, so every key has a value and no defaults are needed here.

const TEMPLATE_SCHEMAS = {
  github: githubSchema,
  repos: reposSchema,
  stats: statsSchema,
  "tech-stack": techStackSchema,
  intro: introSchema,
  terminal: terminalSchema,
  "ai-usage": aiUsageSchema,
  certifications: certificationsSchema,
  "latest-posts": latestPostsSchema,
  contribution: contributionSchema,
  quote: quoteSchema,
} satisfies Record<TemplateId, Schema.Top>;

/** Each template's settings, as its schema checks them. */
export type TemplateSettings = { [K in TemplateId]: (typeof TEMPLATE_SCHEMAS)[K]["Type"] };

/**
 * Checks a template's settings. On failure it returns each bad field as a `settings.…` path. Unknown
 * keys are dropped from the result.
 */
export function checkTemplateSettings<K extends TemplateId>(
  templateId: K,
  settings: Record<string, unknown>,
): { ok: true; settings: TemplateSettings[K] } | { ok: false; issues: FieldIssue[] } {
  const schemas: { [T in TemplateId]: Schema.Codec<TemplateSettings[T]> } = TEMPLATE_SCHEMAS;
  const schema: Schema.Codec<TemplateSettings[K]> = schemas[templateId];
  const decoded = Schema.decodeUnknownResult(schema, { errors: "all" })(settings);
  return Result.isSuccess(decoded)
    ? { ok: true, settings: decoded.success }
    : { ok: false, issues: fieldIssues(decoded.failure.issue, "settings") };
}
