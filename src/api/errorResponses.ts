import "server-only";
import { NextResponse } from "next/server";
import type { TimedLimit } from "@/src/api/apiError";
import { LIMIT_TITLES } from "@/src/api/limitMessages";

// The API's error responses. `readApiError` (apiError.ts) reads them in the browser, so keep the
// two in sync.

export function errorResponse(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

/**
 * A 429 that names the limit. `resetAt` is an absolute time, so the browser can show it in the
 * visitor's time zone.
 */
export function tooManyRequests(limit: TimedLimit, resetAt: Date) {
  const seconds = Math.max(1, Math.ceil((resetAt.getTime() - Date.now()) / 1000));
  return NextResponse.json(
    { error: `${LIMIT_TITLES[limit]}.`, limit, resetAt: resetAt.toISOString() },
    { status: 429, headers: { "Retry-After": String(seconds) } },
  );
}

/** A 404 that points at `settings.username`, so the studio can offer to change it. */
export function githubUserNotFound(username: string) {
  return errorResponse(`No GitHub user named @${username}`, 404, {
    issues: [{ path: "settings.username", message: "No GitHub user with this name" }],
  });
}
