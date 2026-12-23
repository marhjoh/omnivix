import { githubDefinition } from "@/src/templates/github/definition";
import { reposDefinition } from "@/src/templates/repos/definition";
import { statsDefinition } from "@/src/templates/stats/definition";
import { techStackDefinition } from "@/src/templates/tech-stack/definition";
import { introDefinition } from "@/src/templates/intro/definition";
import { terminalDefinition } from "@/src/templates/terminal/definition";
import { aiUsageDefinition } from "@/src/templates/ai-usage/definition";
import { certificationsDefinition } from "@/src/templates/certifications/definition";
import { latestPostsDefinition } from "@/src/templates/latest-posts/definition";
import { contributionDefinition } from "@/src/templates/contribution/definition";
import { quoteDefinition } from "@/src/templates/quote/definition";
import { listText } from "@/src/lib/text";
import type { TemplateDefinition, TemplateId } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";

export const templateRegistry: { [K in TemplateId]: TemplateDefinition<TemplateSettings[K]> } = {
  github: githubDefinition,
  repos: reposDefinition,
  stats: statsDefinition,
  "tech-stack": techStackDefinition,
  intro: introDefinition,
  terminal: terminalDefinition,
  "ai-usage": aiUsageDefinition,
  certifications: certificationsDefinition,
  "latest-posts": latestPostsDefinition,
  contribution: contributionDefinition,
  quote: quoteDefinition,
};

/** Own keys only, so inherited names like "constructor" or "toString" aren't templates. */
export function isTemplateId(id: string): id is TemplateId {
  return Object.hasOwn(templateRegistry, id);
}

export function getTemplates() {
  return Object.values(templateRegistry);
}

/** "Your GitHub stats: stars, followers and languages", for search results and `/llms.txt`. */
export function templateSummary(id: TemplateId): string {
  const template = templateRegistry[id];
  const highlights: string[] = template.highlights;
  const fields: { key: string; label: string }[] = template.schema;
  const labels = highlights.map((key) =>
    fields.find((field) => field.key === key)!.label.toLowerCase(),
  );
  return `${template.meta.description}: ${listText(labels, "and")}`;
}
