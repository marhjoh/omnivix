import { devices, expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { fakeGithub, USERNAME } from "./github";
import { encodeAiUsage, USAGE_DAYS } from "@/src/templates/ai-usage/aiUsage";
import { ADMIN_PASSWORD } from "../playwright.config";

function pageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

const preview = (page: Page) => page.locator(".omnivix-artboard");
const download = (page: Page) => page.getByRole("button", { name: /^Download / });

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

/** Opens the quote template from the landing page. True if the landing page's document stayed. */
async function openQuoteCard(page: Page): Promise<boolean> {
  await page.goto("/");
  await page.evaluate(() => {
    const root = document.documentElement;
    root.setAttribute("data-same-document", "");
    new MutationObserver(() => {
      if (!document.title) root.setAttribute("data-title-went-blank", "");
    }).observe(document.head, { childList: true });
  });
  await page.getByRole("link", { name: "Quote Banner" }).click();
  await expect(preview(page)).toHaveAttribute("data-state", "ready");
  await expect(page).toHaveTitle("Quote Banner | Omnivix");
  return (await page.locator("html[data-same-document]").count()) === 1;
}

test("a template card opens inside the app with a mouse", async ({ page }) => {
  const errors = pageErrors(page);
  expect(await openQuoteCard(page)).toBe(true);
  // The tab shows the URL while the title is blank.
  await expect(page.locator("html[data-title-went-blank]")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveTitle("Omnivix");
  await expect(page.getByRole("link", { name: "Quote Banner" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("a template card loads a new page on a touch screen", async ({ browser }) => {
  const context = await browser.newContext(devices["Pixel 7"]);
  expect(await openQuoteCard(await context.newPage())).toBe(false);
  await context.close();
});

test("the quote banner loads and downloads as a PNG", async ({ page }) => {
  const errors = pageErrors(page);
  await page.goto("/studio/quote");
  await expect(preview(page)).toHaveAttribute("data-state", "ready");
  await expect(download(page)).toBeEnabled();

  const [file] = await Promise.all([page.waitForEvent("download"), download(page).click()]);
  expect(file.suggestedFilename()).toMatch(/\.png$/);
  const bytes = await (await file.createReadStream()).toArray();
  expect(Buffer.concat(bytes).subarray(0, 4)).toEqual(PNG_SIGNATURE);
  expect(errors).toEqual([]);
});

test("the tech stack banner adds an icon found by search", async ({ page }) => {
  const errors = pageErrors(page);
  await page.goto("/studio/tech-stack");
  await expect(preview(page)).toHaveAttribute("data-state", "ready");

  await page.getByRole("combobox", { name: "Icons" }).fill("rust");
  await page.getByRole("option", { name: "Rust", exact: true }).click();
  await expect(page.getByRole("button", { name: "Remove Rust" })).toBeVisible();
  await expect(preview(page).getByText("Rust", { exact: true })).toBeVisible();
  await expect(download(page)).toBeEnabled();
  expect(errors).toEqual([]);
});

test("the certifications banner adds a certification with a suggested issuer", async ({ page }) => {
  const errors = pageErrors(page);
  await page.goto("/studio/certifications");
  await expect(preview(page)).toHaveAttribute("data-state", "ready");

  await page.getByRole("button", { name: "Add certification" }).click();
  await page.getByLabel("Certification 5 name").fill("Docker Certified Associate");
  await page.getByRole("combobox", { name: "Certification 5 issuer" }).fill("docker");
  await page.getByRole("option", { name: "Docker", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "Certification 5 issuer" })).toHaveValue(
    "Docker",
  );
  await page.getByLabel("Certification 5 year").fill("2026");
  await expect(preview(page).getByText("Docker Certified Associate")).toBeVisible();
  await expect(preview(page).getByText("Docker, 2026")).toBeVisible();

  // Focus stays with a moved certification, so pressing again keeps moving it.
  await page.getByRole("button", { name: "Move Docker Certified Associate up" }).press("Enter");
  await expect(
    page.getByRole("button", { name: "Move Docker Certified Associate up" }),
  ).toBeFocused();
  await expect(page.getByLabel("Certification 4 name")).toHaveValue("Docker Certified Associate");
  await expect(download(page)).toBeEnabled();
  expect(errors).toEqual([]);
});

test("the latest posts banner asks for a feed and shows its posts", async ({ page }) => {
  const errors = pageErrors(page);
  const requested: string[] = [];
  await page.route("**/api/feed?**", (route) => {
    requested.push(new URL(route.request().url()).searchParams.get("url") ?? "");
    return route.fulfill({
      json: {
        posts: [
          { title: "Shipping a banner generator", date: "2026-11-02" },
          { title: "What I learned from RSS", date: "2026-10-12" },
        ],
      },
    });
  });
  await page.goto("/studio/latest-posts");
  const dialog = page.getByRole("dialog", { name: "Set your feed" });
  await expect(dialog).toBeVisible();

  await dialog.getByLabel("Feed link", { exact: true }).fill("dev.to/ada");
  await dialog.getByRole("button", { name: "Set feed" }).click();
  await expect(dialog).toBeHidden();
  await expect(preview(page).getByText("Shipping a banner generator")).toBeVisible();
  await expect(preview(page).getByText("Nov 2, 2026")).toBeVisible();
  expect(requested).toContain("https://dev.to/feed/ada");
  await expect(download(page)).toBeEnabled();
  expect(errors).toEqual([]);
});

test("the latest posts banner explains a feed it can't read", async ({ page }) => {
  await page.route("**/api/feed?**", (route) =>
    route.fulfill({ status: 422, json: { error: "That feed has no posts yet." } }),
  );
  await page.goto("/studio/latest-posts");
  const dialog = page.getByRole("dialog", { name: "Set your feed" });
  await dialog.getByLabel("Feed link", { exact: true }).fill("example.com/feed.xml");
  await dialog.getByRole("button", { name: "Set feed" }).click();

  await expect(preview(page)).toContainText("That feed has no posts yet");
  await preview(page).getByRole("button", { name: "Set feed" }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Feed link", { exact: true })).toHaveValue("example.com/feed.xml");
});

test("the intro banner shows a typed name and link without GitHub data", async ({ page }) => {
  const errors = pageErrors(page);
  await page.goto("/studio/intro");
  await expect(preview(page)).toContainText("Set your name");
  await expect(download(page)).toBeDisabled();

  // The preview's button opens the field's group when it's closed.
  const name = page.getByLabel("Name", { exact: true });
  await page.getByRole("heading", { name: "Intro", exact: true }).click();
  await expect(name).toBeHidden();
  await preview(page).getByRole("button", { name: "Set name" }).click();
  await expect(name).toBeFocused();

  await name.fill("Ada Lovelace");
  await page.getByLabel("Website", { exact: true }).fill("https://ada.dev/");
  await expect(preview(page).getByText("Ada Lovelace", { exact: true })).toBeVisible();
  await expect(preview(page).getByText("ada.dev", { exact: true })).toBeVisible();
  await expect(download(page)).toBeEnabled();
  expect(errors).toEqual([]);
});

test("the AI usage banner reads ccusage output pasted in its dialog", async ({ page }) => {
  const errors = pageErrors(page);
  await page.goto("/studio/ai-usage");
  const dialog = page.getByRole("dialog", { name: "Set your AI usage" });
  const field = dialog.getByLabel("ccusage output");
  await expect(field).toBeFocused();

  await expect(dialog.getByRole("button", { name: "Set usage" })).toBeDisabled();
  await field.fill("not ccusage");
  await dialog.getByRole("button", { name: "Set usage" }).click();
  await expect(page.getByText("This isn't JSON.")).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(preview(page)).toContainText("Set your AI usage");
  await expect(preview(page).getByRole("button", { name: "Set usage" })).toBeFocused();
  await expect(download(page)).toBeDisabled();

  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Set usage", exact: true }).click();
  // It opens fresh, without the paste that failed.
  await expect(field).toHaveValue("");
  await expect(field).toBeFocused();
  await field.fill(
    JSON.stringify({
      daily: [
        {
          date: "2026-10-01",
          totalTokens: 5000,
          totalCost: 3.2,
          modelBreakdowns: [{ modelName: "claude-haiku-4-5-20251001", inputTokens: 5000 }],
        },
      ],
    }),
  );
  await dialog.getByRole("button", { name: "Set usage" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("This isn't JSON.")).toBeHidden();
  await expect(preview(page)).toHaveAttribute("data-state", "ready");
  await expect(preview(page).getByText("Haiku 4.5")).toBeVisible();
  await expect(page.getByRole("button", { name: "AI usage Oct 1, 2026" })).toBeVisible();
  await expect(download(page)).toBeEnabled();
  expect(errors).toEqual([]);
});

test("a studio link with AI usage renders the same on the server and in the browser", async ({
  page,
}) => {
  const errors = pageErrors(page);
  const usage = encodeAiUsage({
    end: "2026-11-07",
    levels: "0".repeat(USAGE_DAYS - 40) + "2".repeat(40),
    tokens: 5000,
    cost: 3,
    models: [{ name: "Opus 5.5", percent: 100 }],
    agents: [{ name: "Claude Code", percent: 100 }],
  });
  await page.goto(`/studio/ai-usage?usage=${encodeURIComponent(usage)}`);
  await expect(preview(page)).toHaveAttribute("data-state", "ready");
  await expect(page.getByRole("button", { name: "AI usage Sep 29 – Nov 7, 2026" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("a transparent image URL has no background color", async ({ request }) => {
  const response = await request.get("/banner/quote.png?transparent=true");
  expect(response.status()).toBe(200);
  // The corner is outside the quote, so only the background color could fill it.
  const { data } = await sharp(await response.body())
    .ensureAlpha()
    .extract({ left: 0, top: 0, width: 1, height: 1 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  expect(data[3]).toBe(0);
});

test("an unknown template answers 404 in the studio and as an image URL", async ({ request }) => {
  expect((await request.get("/studio/no-such-template")).status()).toBe(404);
  expect((await request.get("/banner/no-such-template.png")).status()).toBe(404);
});

test("a tap opens the banner full screen on a phone, and a drag doesn't", async ({ browser }) => {
  const context = await browser.newContext(devices["Pixel 7"]);
  const page = await context.newPage();
  await page.goto("/studio/quote");
  const fullScreen = page.getByRole("dialog", { name: "Full screen preview" });
  const button = page.getByRole("button", { name: "Open full screen" });
  await expect(button).toBeVisible();

  const box = (await preview(page).boundingBox())!;
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  // Playwright has no touch drag, so this sends the touches through Chromium.
  const touches = await context.newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) =>
    touches.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x === undefined ? [] : [{ x, y: center.y }],
    });
  await touch("touchStart", center.x);
  await touch("touchMove", center.x + 20);
  await touch("touchMove", center.x + 40);
  await touch("touchEnd");
  await expect(fullScreen).toBeHidden();

  await page.touchscreen.tap(center.x, center.y);
  await expect(fullScreen).toBeVisible();
  await fullScreen.getByRole("button", { name: "Close" }).tap();
  await expect(fullScreen).toBeHidden();

  await button.tap();
  await expect(fullScreen).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(fullScreen).toBeHidden();
  await expect(button).toBeFocused();
  await context.close();
});

test("the settings start closed on a phone held sideways", async ({ browser }) => {
  const context = await browser.newContext(devices["Pixel 7 landscape"]);
  const page = await context.newPage();
  await page.goto("/studio/quote");
  await expect(preview(page)).toHaveAttribute("data-state", "ready");
  // No room under the banner, so the button is only there for screen readers.
  await expect(page.getByRole("button", { name: "Open full screen" })).not.toBeInViewport();
  await page.getByRole("button", { name: "Show settings" }).tap();
  await expect(page.getByRole("button", { name: "Hide settings" })).toBeVisible();
  await context.close();
});

test("a small window on a computer offers no full screen", async ({ page }) => {
  // As short as a zoomed-in browser.
  await page.setViewportSize({ width: 960, height: 450 });
  await page.goto("/studio/quote");
  await expect(preview(page)).toHaveAttribute("data-state", "ready");
  await expect(page.getByRole("button", { name: "Hide settings" })).toBeVisible();
  await page.setViewportSize({ width: 700, height: 600 });
  await expect(page.getByRole("button", { name: "Show settings" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open full screen" })).toHaveCount(0);
});

test("picking Transparent shows the preview over a checkerboard", async ({ page }) => {
  await page.goto("/studio/quote");
  await expect(preview(page)).toHaveAttribute("data-state", "ready");
  await expect(preview(page)).not.toHaveAttribute("data-transparent");
  await page.getByRole("button", { name: /^Export options/ }).click();
  await page.getByRole("button", { name: /^Transparent/ }).click();
  await expect(preview(page)).toHaveAttribute("data-transparent");
  await expect(download(page)).toHaveAccessibleName("Download transparent PNG");
});

test("the export panel copies the banner's image URL as Markdown that links to the studio", async ({
  page,
  context,
  request,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/studio/quote");
  await expect(preview(page)).toHaveAttribute("data-state", "ready");
  await page.getByRole("button", { name: /^Export options/ }).click();
  await page.getByRole("button", { name: "Markdown", exact: true }).click();
  await expect(page.getByText("Markdown copied.")).toBeVisible();

  const markdown = await page.evaluate(() => navigator.clipboard.readText());
  const [, url, studio] = /^\[!\[Quote Banner\]\((\S+)\)\]\((\S+)\)$/.exec(markdown) ?? [];
  expect(url).toMatch(/\/banner\/quote\.png/);
  expect(new URL(studio).pathname).toBe("/studio/quote");
  const image = await request.get(url);
  expect(image.status()).toBe(200);
  expect(image.headers()["cache-control"]).toBe(
    "public, s-maxage=86400, stale-while-revalidate=604800",
  );
  expect((await image.body()).subarray(0, 4)).toEqual(PNG_SIGNATURE);
});

test("the export panel copies a studio link that opens the banner's settings", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/studio/quote?creditStyle=chip&quote=Ship%20it");
  await expect(preview(page)).toHaveAttribute("data-state", "ready");
  await page.getByRole("button", { name: /^Export options/ }).click();
  await page.getByRole("button", { name: "Studio link", exact: true }).click();
  await expect(page.getByText("Studio link copied.")).toBeVisible();

  const link = new URL(await page.evaluate(() => navigator.clipboard.readText()));
  expect(link.pathname).toBe("/studio/quote");
  expect(Object.fromEntries(link.searchParams)).toEqual({ creditStyle: "chip", quote: "Ship it" });
});

test.describe("GitHub banners", () => {
  test.beforeEach(async ({ context }) => {
    await context.addCookies([
      { name: "omnivix-username", value: USERNAME, url: "http://localhost:3100" },
    ]);
  });

  for (const templateId of ["github", "repos", "stats", "terminal", "contribution"]) {
    test(`${templateId} loads with its data`, async ({ page }) => {
      const errors = pageErrors(page);
      await fakeGithub(page, () => "data");
      await page.goto(`/studio/${templateId}`);
      await expect(preview(page)).toHaveAttribute("data-state", "ready");
      await expect(download(page)).toBeEnabled();
      expect(errors).toEqual([]);
    });
  }

  test("the repos banner offers the user's repositories when they pick their own", async ({
    page,
  }) => {
    await fakeGithub(page, () => "data");
    await page.goto("/studio/repos?repoSource=selected");
    // Not pinned, so only the picker lists it.
    await expect(page.getByRole("button", { name: "linguist" })).toBeVisible();
    await expect(page.getByRole("slider")).toHaveCount(0);
  });

  test("a studio link draws text in the contribution grid", async ({ page }) => {
    const errors = pageErrors(page);
    await fakeGithub(page, () => "data");
    await page.goto("/studio/contribution?gridText=Hi%202026");
    await expect(preview(page)).toHaveAttribute("data-state", "ready");
    await expect(page.getByLabel("Grid text", { exact: true })).toHaveValue("Hi 2026");
    await expect(page.getByRole("button", { name: "Contributions" })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("an unknown user offers to change the username", async ({ page }) => {
    await fakeGithub(page, () => "not-found");
    await page.goto("/studio/github");
    await expect(preview(page)).toContainText(`No GitHub user named @${USERNAME}`);
    await expect(page.getByRole("button", { name: "Set username" })).toBeVisible();
    await expect(download(page)).toBeDisabled();
  });

  test("GitHub's rate limit says when to try again", async ({ page }) => {
    await fakeGithub(page, () => "rate-limited");
    await page.goto("/studio/github");
    await expect(preview(page)).toContainText("GitHub's limit is reached");
    await expect(page.getByRole("button", { name: "Try again" })).toBeDisabled();
  });

  test("a network error recovers with Try again", async ({ page }) => {
    let answer: "offline" | "data" = "offline";
    await fakeGithub(page, () => answer);
    await page.goto("/studio/github");
    await expect(preview(page)).toContainText("Couldn't load GitHub data");

    answer = "data";
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(preview(page)).toHaveAttribute("data-state", "ready");
    await expect(download(page)).toBeEnabled();
  });
});

test.describe("admin analytics", () => {
  for (const path of ["/admin", "/admin/analytics.csv"]) {
    test(`asks for the password on ${path}`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(401);
      expect(response.headers()["www-authenticate"]).toMatch(/^Basic /);
    });
  }

  test("opens with the password", async ({ browser }) => {
    const context = await browser.newContext({
      httpCredentials: { username: "admin", password: ADMIN_PASSWORD },
    });
    const page = await context.newPage();
    const errors = pageErrors(page);
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Analytics" })).toBeVisible();
    // The smoke tests run without a store.
    await expect(page.getByText("No Redis store is connected")).toBeVisible();
    await page.getByRole("link", { name: "7 days" }).click();
    await expect(page.getByRole("link", { name: "7 days" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(errors).toEqual([]);
    await context.close();
  });
});
