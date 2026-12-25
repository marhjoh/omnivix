import "server-only";
import { userAgent, type NextRequest } from "next/server";

/** Agents often put their name in a browser's User-Agent: `Mozilla/5.0 (compatible; GPTBot/1.0)`. */
const AGENT_NAME = /(?<=compatible; )[\w.-]+|[\w.-]*bot\b|HeadlessChrome/i;

/** Anyone can set these headers, so a name can be any length. */
const MAX_NAME_LENGTH = 30;

export const BROWSER = "Browser";

/** The site an agent signs with, its name, "Browser", or the first word, like "curl". */
export function agentName(request: NextRequest): string {
  const { ua, browser } = userAgent(request);
  const signedBy = /https?:\/\/([\w.-]+)/.exec(request.headers.get("signature-agent") ?? "")?.[1];
  const name =
    signedBy ?? AGENT_NAME.exec(ua)?.[0] ?? (browser.name ? BROWSER : /^[\w.-]+/.exec(ua)?.[0]);
  return name?.slice(0, MAX_NAME_LENGTH) || "unknown";
}
