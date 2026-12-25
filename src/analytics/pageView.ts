import "server-only";
import { userAgent, type NextRequest } from "next/server";
import { TEMPLATE_IDS } from "@/src/templates/types";
import { isOneOf } from "@/src/lib/isOneOf";
import { agentName, BROWSER } from "@/src/analytics/agentName";
import { countEvent, visitorId } from "@/src/analytics/counters";
import { SERIES } from "@/src/analytics/series";

const STUDIO_PATH = /^\/studio\/([a-z-]+)$/;

/** Shared links can name their source, like `?ref=reddit`. */
const SOURCE_PARAMS = ["ref", "utm_source"];

const MAX_SOURCE_LENGTH = 60;

/** Browser names come from the User-Agent, which anyone can set. */
const MAX_NAME_LENGTH = 30;

/**
 * Counts page loads and templates opened from the landing page as page views, without cookies.
 * Switching templates in the studio only counts as opening the template.
 */
export function countPageView(request: NextRequest): void {
  const { pathname } = request.nextUrl;
  const page = pageOf(pathname);
  if (!page || isTestBrowser(request)) return;
  if (isAgent(request)) {
    // Crawlers that run scripts also fetch pages in the background.
    if (request.headers.get("sec-fetch-dest") === "empty") return;
    countEvent([`${SERIES.agentVisit}:${agentName(request)}`]);
    return;
  }
  const from = previousPath(request);
  const openedInApp = page !== "/" && from !== null && from !== pathname;
  if (!isPageLoad(request) && !openedInApp) return;
  const opened = page === "/" ? [] : [`${SERIES.opened}:${page.replace("/studio/", "")}`];
  if (openedInApp && from !== "/") {
    countEvent(opened);
    return;
  }
  countEvent([...pageViewFields(request, page), ...opened], {
    id: visitorId(request),
    steps: page === "/" ? ["site"] : ["site", "studio"],
  });
}

function pageOf(path: string): string | null {
  if (path === "/") return "/";
  const templateId = STUDIO_PATH.exec(path)?.[1];
  return isOneOf(TEMPLATE_IDS, templateId) ? `/studio/${templateId}` : null;
}

/** Headless browsers, like Vercel's deployment screenshots, and Lighthouse runs. */
function isTestBrowser(request: NextRequest): boolean {
  return /Headless|Lighthouse/.test(userAgent(request).ua);
}

/**
 * Known bots, AI agents that sign their requests
 * (https://datatracker.ietf.org/doc/draft-meunier-web-bot-auth-architecture/), and other clients
 * that don't send a browser's headers.
 */
function isAgent(request: NextRequest): boolean {
  return (
    userAgent(request).isBot ||
    request.headers.has("signature-agent") ||
    (!request.headers.has("sec-fetch-dest") && agentName(request) !== BROWSER)
  );
}

/** Browsers send these on a navigation. Prefetches and most bots don't. */
function isPageLoad(request: NextRequest): boolean {
  return (
    request.headers.get("sec-fetch-dest") === "document" &&
    request.headers.get("sec-fetch-mode") === "navigate"
  );
}

/**
 * The page a link inside the app was clicked on, or null for a page load. Next hides its own
 * headers from the proxy, so the referrer has to tell.
 */
function previousPath(request: NextRequest): string | null {
  if (isPageLoad(request) || request.headers.get("sec-fetch-site") !== "same-origin") return null;
  return URL.parse(request.headers.get("referer") ?? "")?.pathname ?? null;
}

function pageViewFields(request: NextRequest, page: string): string[] {
  const country = request.headers.get("x-vercel-ip-country") ?? "";
  const { device, browser } = userAgent(request);
  return [
    SERIES.views,
    `${SERIES.page}:${page}`,
    `${SERIES.referrer}:${sourceOf(request)}`,
    `${SERIES.country}:${/^[A-Z]{2}$/.test(country) ? country : "unknown"}`,
    `${SERIES.device}:${device.type === "mobile" || device.type === "tablet" ? device.type : "desktop"}`,
    `${SERIES.browser}:${cleanName(browser.name)}`,
  ];
}

function cleanName(name: string | undefined): string {
  return (
    name
      ?.replace(/[^\w .-]/g, "")
      .trim()
      .slice(0, MAX_NAME_LENGTH) || "unknown"
  );
}

function cleanParam(value: string | null): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, MAX_SOURCE_LENGTH);
}

/** A `?ref=` in the link, else the referring site. Links from Omnivix itself count as direct. */
function sourceOf(request: NextRequest): string {
  for (const param of SOURCE_PARAMS) {
    const value = cleanParam(request.nextUrl.searchParams.get(param));
    if (value) return value;
  }
  const referrer = URL.parse(request.headers.get("referer") ?? "")?.hostname.replace(/^www\./, "");
  if (!referrer || referrer === request.nextUrl.hostname.replace(/^www\./, "")) return "direct";
  return referrer.slice(0, MAX_SOURCE_LENGTH);
}
