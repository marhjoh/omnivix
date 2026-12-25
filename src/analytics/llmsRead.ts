import "server-only";
import { userAgent, type NextRequest } from "next/server";
import { countEvent } from "@/src/analytics/counters";
import { SERIES } from "@/src/analytics/series";

/**
 * Crawlers and assistants often send a browser's User-Agent with their own name in it, like
 * `Mozilla/5.0 (compatible; AhrefsBot/7.0)`.
 */
const AGENT_NAME = /(?<=compatible; )[\w.-]+|[\w.-]*bot\b|HeadlessChrome/i;

/** Anyone can set the User-Agent, so a name can be any length. */
const MAX_NAME_LENGTH = 30;

export function countLlmsRead(request: NextRequest): void {
  countEvent([`${SERIES.llmsReader}:${readerOf(request)}`]);
}

/** The agent's own name, "Browser", or the User-Agent's first word, like "curl" or "node". */
function readerOf(request: NextRequest): string {
  const { ua, browser } = userAgent(request);
  const name = AGENT_NAME.exec(ua)?.[0] ?? (browser.name ? "Browser" : /^[\w.-]+/.exec(ua)?.[0]);
  return name?.slice(0, MAX_NAME_LENGTH) || "unknown";
}
