import "server-only";
import { Cause, Effect } from "effect";
import { NextResponse, type NextRequest } from "next/server";
import type { GithubError } from "@/src/github/errors";
import { isGithubUsername } from "@/src/github/githubUsername";
import { githubDataLimit } from "@/src/server/requestLimits";
import { errorResponse, githubUserNotFound, tooManyRequests } from "@/src/api/errorResponses";
import type { TimedLimit } from "@/src/api/apiError";
import type { GithubRateLimited } from "@/src/github/errors";

/**
 * Shared handler for the GitHub API routes, which take `?username=`. An invalid username gets a
 * 404, so the studio offers to change it. Unexpected failures are logged and return 502 with
 * `failure`. The CDN caches the data for `ttlMs`, the same as the server cache, so repeat requests
 * don't reach this server. `onLimitHit` hears about every 429, so the caller can count them.
 */
export async function githubRoute<T>(
  request: NextRequest,
  {
    failure,
    ttlMs,
    load,
    onLimitHit,
  }: {
    failure: string;
    ttlMs: number;
    load: (username: string) => Effect.Effect<T, GithubError>;
    onLimitHit: (limit: TimedLimit) => void;
  },
): Promise<Response> {
  const username = request.nextUrl.searchParams.get("username")?.trim() ?? "";
  if (!isGithubUsername(username)) return githubUserNotFound(username);
  const limitedUntil = await githubDataLimit(request);
  if (limitedUntil) {
    onLimitHit("requests");
    return tooManyRequests("requests", limitedUntil);
  }
  return Effect.runPromise(
    load(username).pipe(
      Effect.map((data) =>
        NextResponse.json(data, {
          headers: { "Cache-Control": `public, s-maxage=${Math.round(ttlMs / 1000)}` },
        }),
      ),
      Effect.catchTags(githubErrorResponses(username, onLimitHit)),
      Effect.catchCause((cause) =>
        Effect.sync(() => {
          console.error(failure, Cause.pretty(cause));
          return errorResponse(failure, 502);
        }),
      ),
    ),
  );
}

/**
 * `Effect.catchTags` handlers that turn GitHub errors into responses. The GitHub routes use them,
 * and so does the export, because its render page loads GitHub data.
 */
export function githubErrorResponses(username: string, onLimitHit: (limit: TimedLimit) => void) {
  return {
    GithubRateLimited: ({ resetAt }: GithubRateLimited) => {
      onLimitHit("github");
      return Effect.succeed(tooManyRequests("github", resetAt));
    },
    GithubUserNotFound: () => Effect.succeed(githubUserNotFound(username)),
  };
}
