import { SITE_LINKS } from "@/src/lib/siteConfig";
import type { TemplateId } from "@/src/templates/types";
import { encodeAiUsage, USAGE_DAYS, usageStart } from "@/src/templates/ai-usage/aiUsage";

/** The running app. Defaults to `pnpm dev` unless BASE_URL is set. */
export const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

export const USERNAME = SITE_LINKS.maintainerHandle;

/** A laptop screen, for full-page captures. */
export const DESKTOP_VIEWPORT = { width: 1440, height: 900 } as const;

/** "123 KB", for the sizes the scripts log. */
export function kb(bytes: number): string {
  return `${Math.round(bytes / 1024)} KB`;
}

/** docs/demo-feed.xml, read from GitHub because the export only reads public https:// feeds. */
const DEMO_FEED = "https://raw.githubusercontent.com/marhjoh/omnivix/main/docs/demo-feed.xml";

/** Made-up usage, busier toward the end and quieter on weekends. */
function demoAiUsage(): string {
  const end = "2026-11-07";
  let seed = 42;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const startWeekday = new Date(`${usageStart(end)}T00:00:00Z`).getUTCDay();
  const levels = Array.from({ length: USAGE_DAYS }, (_, day) => {
    const progress = day / USAGE_DAYS;
    const weekend = [0, 6].includes((startWeekday + day) % 7);
    if (random() > (0.2 + 0.75 * progress) * (weekend ? 0.4 : 1)) return 0;
    return Math.min(4, 1 + Math.floor(random() * 4 * (0.4 + progress)));
  }).join("");
  return encodeAiUsage({
    end,
    levels,
    tokens: 1_284_000_000,
    cost: 2914,
    models: [
      { name: "Opus 5.5", percent: 52 },
      { name: "Sonnet 5.5", percent: 30 },
      { name: "GPT-5", percent: 14 },
      { name: "Other", percent: 4 },
    ],
    agents: [
      { name: "Claude Code", percent: 82 },
      { name: "Codex", percent: 18 },
    ],
  });
}

/** For the banners that have nothing to draw with their default settings. */
export const DEMO_SETTINGS: Partial<Record<TemplateId, Record<string, string>>> = {
  intro: {
    name: "Martin Johannessen",
    headline: "Developer",
    tagline: "Turning messy real-world problems into products.",
    github: USERNAME,
    linkedin: "martinhejo",
  },
  "ai-usage": { usage: demoAiUsage() },
  "latest-posts": { feed: DEMO_FEED },
};
