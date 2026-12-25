import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { countEvent } = vi.hoisted(() => ({ countEvent: vi.fn() }));

vi.mock("@/src/analytics/counters", () => ({ countEvent }));

const { countLlmsRead } = await import("./llmsRead");

function read(userAgent?: string) {
  countLlmsRead(
    new NextRequest("https://omnivix.app/llms.txt", {
      headers: userAgent === undefined ? {} : { "user-agent": userAgent },
    }),
  );
  return countEvent.mock.calls.at(-1)?.[0];
}

afterEach(() => countEvent.mockReset());

describe("countLlmsRead", () => {
  it("names an agent inside a browser's User-Agent", () => {
    expect(
      read(
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
      ),
    ).toEqual(["llms:reader:ClaudeBot"]);
    expect(read("Mozilla/5.0 (compatible; ChatGPT-User/1.0; +https://openai.com/bot)")).toContain(
      "llms:reader:ChatGPT-User",
    );
  });

  it('names an agent without "compatible" in front', () => {
    expect(
      read(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)",
      ),
    ).toEqual(["llms:reader:Applebot"]);
    expect(
      read(
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/140.0 Safari/537.36",
      ),
    ).toEqual(["llms:reader:HeadlessChrome"]);
  });

  it("names an agent that looks like a browser by the site it signs with", () => {
    countLlmsRead(
      new NextRequest("https://omnivix.app/llms.txt", {
        headers: {
          "user-agent": "Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/140.0 Safari/537.36",
          "signature-agent": '"https://chatgpt.com"',
        },
      }),
    );
    expect(countEvent).toHaveBeenCalledWith(["llms:reader:chatgpt.com"]);
  });

  it("counts a browser as Browser", () => {
    expect(
      read(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36",
      ),
    ).toContain("llms:reader:Browser");
  });

  it("uses the first word for other clients", () => {
    expect(read("curl/8.7.1")).toContain("llms:reader:curl");
    expect(read("python-httpx/0.28.1")).toContain("llms:reader:python-httpx");
    expect(read("x".repeat(100))).toContain(`llms:reader:${"x".repeat(30)}`);
  });

  it("counts a missing User-Agent as unknown", () => {
    expect(read()).toContain("llms:reader:unknown");
    expect(read("(nothing)")).toContain("llms:reader:unknown");
  });
});
