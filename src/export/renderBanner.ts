import "server-only";
import { Cause, Effect } from "effect";
import { NextResponse, type NextRequest } from "next/server";
import type { ParsedExportRequest } from "@/src/export/payload";
import { resolveExportImages, withImagePaths } from "@/src/export/images";
import { createExportToken } from "@/src/export/exportToken";
import { captureBanner } from "@/src/export/playwright";
import { FILE_TYPE_DETAILS } from "@/src/images/fileTypes";
import { ExportTimedOut } from "@/src/export/errors";
import { getFeed } from "@/src/feeds/client";
import type { TimedLimit } from "@/src/api/apiError";
import { errorResponse, githubUserNotFound, tooManyRequests } from "@/src/api/errorResponses";
import { githubErrorResponses } from "@/src/github/githubRoute";
import { usernameOf } from "@/src/templates/githubSettings";
import { countEvent, visitorId, VISITOR_STEPS } from "@/src/analytics/counters";
import { countLimitHit, countRefused, failureFields } from "@/src/analytics/series";
import { exportFields, type ExportSource } from "@/src/export/exportFields";

/** The token holds all the settings, and proxies refuse very long URLs. */
const MAX_RENDER_URL_LENGTH = 7500;

/**
 * A render normally takes 6–14 s on Vercel. After this deadline it's stopped and Chromium is
 * closed, instead of running until Vercel ends the function.
 */
const EXPORT_DEADLINE = "45 seconds";

const EXPORT_FAILED = "Couldn't export the banner. Try again.";

function renderUrl(request: NextRequest, templateId: string, token: string): string {
  return `${publicOrigin(request)}/render/${templateId}?token=${encodeURIComponent(token)}`;
}

/**
 * The origin Playwright opens the render page on. On Vercel, the platform sets the forwarded
 * headers to the public URL that users visit. That URL has the right deployment, cookies and auth
 * bypass rules, while `nextUrl` can be an internal host. Elsewhere a client could fake those
 * headers, so the server's own origin is used.
 */
function publicOrigin(request: NextRequest): string {
  if (!process.env.VERCEL) return request.nextUrl.origin;
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  if (host) return `https://${host}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return request.nextUrl.origin;
}

/**
 * Renders the banner in Chromium and returns the image or an error response. The export API and
 * image URLs both use it, each with its own limit. The length check runs first, so a request that's
 * too long doesn't count toward the limit.
 */
export async function renderBanner(
  request: NextRequest,
  banner: ParsedExportRequest,
  {
    source,
    limit,
    limitedUntil,
    headers,
  }: {
    source: ExportSource;
    limit: TimedLimit;
    /** The time the limit resets if it's used up, otherwise null. */
    limitedUntil: () => Promise<Date | null>;
    headers: Record<string, string>;
  },
): Promise<Response> {
  const username = usernameOf(banner.settings);
  const planned = withImagePaths(banner);
  if (
    renderUrl(request, planned.templateId, createExportToken(planned)).length >
    MAX_RENDER_URL_LENGTH
  ) {
    countRefused("too-long");
    return errorResponse("Banner settings are too long to export. Shorten the text.", 413);
  }
  const resetAt = await limitedUntil();
  if (resetAt) {
    countLimitHit(limit);
    return tooManyRequests(limit, resetAt);
  }
  const startedAt = performance.now();

  return Effect.runPromise(
    Effect.gen(function* () {
      // A feed that can't be read fails here with its reason, before Chromium starts. The render
      // page loads it again, usually from this server's cache.
      if ("feed" in banner.settings) yield* getFeed(banner.settings.feed);
      const { payload, images } = yield* resolveExportImages(banner);
      const image = yield* captureBanner({
        url: renderUrl(request, payload.templateId, createExportToken(payload)),
        format: payload.format,
        pixelRatio: payload.pixelRatio,
        fileType: payload.fileType,
        transparent: payload.transparent === true,
        images,
      });
      const seconds = (performance.now() - startedAt) / 1000;
      // Counts the earlier steps again, since the studio may have been opened the day before.
      const visitor =
        source === "download" || source === "copy"
          ? { id: visitorId(request), steps: VISITOR_STEPS }
          : undefined;
      countEvent(exportFields(source, payload, seconds), visitor);
      return new NextResponse(new Uint8Array(image), {
        headers: { "Content-Type": FILE_TYPE_DETAILS[payload.fileType].contentType, ...headers },
      });
    }).pipe(
      Effect.timeoutOrElse({
        duration: EXPORT_DEADLINE,
        orElse: () => Effect.fail(new ExportTimedOut()),
      }),
      Effect.catchTags({
        UnusableImage: ({ message }) => {
          countRefused("image");
          return Effect.succeed(errorResponse(message, 400));
        },
        FeedUnreadable: ({ message }) => {
          countRefused("feed");
          return Effect.succeed(errorResponse(message, 422));
        },
        // The render page loads the GitHub data and reports these problems.
        ...githubErrorResponses(username, countLimitHit),
        GithubUserNotFound: () => {
          countRefused("github-user");
          return Effect.succeed(githubUserNotFound(username));
        },
      }),
      Effect.catchCause((cause) =>
        Effect.sync(() => {
          console.error("Export failed", Cause.pretty(cause));
          countEvent(failureFields(failureMessage(Cause.squash(cause))));
          return errorResponse(EXPORT_FAILED, 500);
        }),
      ),
    ),
  );
}

/** The error's tag and message. A failed render's message is its browser error. */
function failureMessage(error: unknown): string {
  const tag = typeof error === "object" && error && "_tag" in error ? String(error._tag) : null;
  const inner = tag && error instanceof Error && error.cause ? error.cause : error;
  const message = inner instanceof Error ? inner.message : String(inner);
  return tag ? `${tag}: ${message}` : message;
}
