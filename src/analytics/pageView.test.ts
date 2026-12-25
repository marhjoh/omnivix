import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { countEvent } = vi.hoisted(() => ({ countEvent: vi.fn() }));

vi.mock("@/src/analytics/counters", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/src/analytics/counters")>()),
  countEvent,
}));

const { countPageView } = await import("./pageView");

const BROWSER =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
const PHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

function visit(url: string, headers: Record<string, string> = {}) {
  return new NextRequest(url, {
    headers: {
      "sec-fetch-dest": "document",
      "sec-fetch-mode": "navigate",
      "user-agent": BROWSER,
      "x-real-ip": "203.0.113.7",
      ...headers,
    },
  });
}

const inApp = (referer: string) => ({
  "sec-fetch-dest": "empty",
  "sec-fetch-site": "same-origin",
  referer,
});

afterEach(() => countEvent.mockReset());

describe("countPageView", () => {
  it("counts the page, source, country and device", () => {
    countPageView(
      visit("https://omnivix.app/studio/github", {
        referer: "https://www.reddit.com/r/github/comments/123",
        "x-vercel-ip-country": "NO",
        "user-agent": PHONE,
      }),
    );
    expect(countEvent).toHaveBeenCalledWith(
      [
        "views",
        "views:page:/studio/github",
        "views:source:reddit.com",
        "views:country:NO",
        "views:device:mobile",
        "views:browser:Mobile Safari",
        "opened:github",
      ],
      { id: expect.any(String), steps: ["site", "studio"] },
    );
  });

  it("prefers a ref in the link, cleaned, over the referrer", () => {
    countPageView(
      visit("https://omnivix.app/?utm_source=News=letter!", {
        referer: "https://x.com/",
      }),
    );
    expect(countEvent.mock.calls[0][0]).toContain("views:source:newsletter");
    expect(countEvent.mock.calls[0][1].steps).toEqual(["site"]);
  });

  it("counts links from Omnivix itself and no referrer as direct", () => {
    countPageView(visit("https://omnivix.app/", { referer: "https://omnivix.app/studio/quote" }));
    countPageView(visit("https://omnivix.app/"));
    for (const [fields] of countEvent.mock.calls) {
      expect(fields).toContain("views:source:direct");
      expect(fields).toContain("views:country:unknown");
      expect(fields).toContain("views:device:desktop");
    }
  });

  it("counts a template opened from the landing page inside the app", () => {
    countPageView(visit("https://omnivix.app/studio/quote", inApp("https://omnivix.app/?ref=x")));
    expect(countEvent.mock.calls[0][0]).toContain("views:page:/studio/quote");
    expect(countEvent.mock.calls[0][1].steps).toEqual(["site", "studio"]);
  });

  it("counts a template switch in the studio as opened, not as a page view", () => {
    countPageView(
      visit("https://omnivix.app/studio/quote", inApp("https://omnivix.app/studio/github")),
    );
    expect(countEvent.mock.calls).toEqual([[["opened:quote"]]]);
  });

  it.each([
    ["Googlebot", { "user-agent": "Googlebot/2.1 (+http://www.google.com/bot.html)" }],
    ["chatgpt.com", { "signature-agent": '"https://chatgpt.com"' }],
  ])("counts a page opened by %s as an agent only", (name, headers) => {
    countPageView(visit("https://omnivix.app/", headers));
    expect(countEvent.mock.calls).toEqual([[[`agents:${name}`]]]);
  });

  it("counts a client without a browser's headers as an agent", () => {
    countPageView(
      new NextRequest("https://omnivix.app/studio/quote", {
        headers: { "user-agent": "Claude-User (claude-code/2.1; +https://support.anthropic.com/)" },
      }),
    );
    expect(countEvent.mock.calls).toEqual([[["agents:Claude-User"]]]);
  });

  it("gives a visitor the same id all day without storing the IP", () => {
    countPageView(visit("https://omnivix.app/"));
    countPageView(visit("https://omnivix.app/studio/quote"));
    countPageView(visit("https://omnivix.app/", { "x-real-ip": "198.51.100.1" }));
    const [first, second, other] = countEvent.mock.calls.map(([, visitor]) => visitor.id);
    expect(first).toBe(second);
    expect(other).not.toBe(first);
    expect(first).not.toContain("203.0.113.7");
  });

  it.each([
    [
      "a refresh of the same template",
      visit("https://omnivix.app/studio/quote", inApp("https://omnivix.app/studio/quote")),
    ],
    [
      "the landing page opened inside the app",
      visit("https://omnivix.app/", inApp("https://omnivix.app/")),
    ],
    ["an unknown template", visit("https://omnivix.app/studio/nope")],
    ["another page", visit("https://omnivix.app/studio/github/opengraph-image/og")],
    [
      "a prefetch",
      visit("https://omnivix.app/", { "sec-fetch-dest": "empty", "sec-fetch-mode": "cors" }),
    ],
    [
      "a bot's background request",
      visit("https://omnivix.app/studio/quote", {
        ...inApp("https://omnivix.app/"),
        "user-agent": "Googlebot/2.1 (+http://www.google.com/bot.html)",
      }),
    ],
    [
      "a headless browser",
      visit("https://omnivix.app/", {
        "user-agent": BROWSER.replace("Chrome/", "HeadlessChrome/"),
      }),
    ],
    [
      "a Lighthouse run",
      visit("https://omnivix.app/", { "user-agent": `${BROWSER} Chrome-Lighthouse` }),
    ],
  ])("skips %s", (_, request) => {
    countPageView(request);
    expect(countEvent).not.toHaveBeenCalled();
  });
});
