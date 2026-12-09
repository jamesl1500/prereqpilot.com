/**
 * Small sliding-window limiter that protects the AI budget from a single user.
 *
 * State is per server instance. On serverless hosting each instance counts
 * separately; move this to a shared store if that ever matters.
 */
import { NextResponse } from 'next/server';

const HOUR_MS = 60 * 60 * 1000;

export const AI_LIMITS = {
  advisor: 40,
  recommendations: 20,
  scenario: 20,
  roadmap: 10,
  transcript: 10,
  programImport: 15,
} as const;

export type AiBucket = keyof typeof AI_LIMITS;

const hits = new Map<string, number[]>();

export function takeToken(bucket: AiBucket, userId: string, now = Date.now()) {
  const key = `${bucket}:${userId}`;
  const recent = (hits.get(key) ?? []).filter((time) => now - time < HOUR_MS);

  if (recent.length >= AI_LIMITS[bucket]) {
    hits.set(key, recent);
    return { allowed: false, retryAfterSeconds: Math.ceil((recent[0] + HOUR_MS - now) / 1000) };
  }

  recent.push(now);
  hits.set(key, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Returns a 429 response when the user is over the limit, otherwise null. */
export function rateLimitResponse(bucket: AiBucket, userId: string): NextResponse | null {
  const { allowed, retryAfterSeconds } = takeToken(bucket, userId);
  if (allowed) return null;
  return NextResponse.json(
    { error: "You've reached the hourly limit for this AI feature. Please try again later." },
    { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
  );
}

export function resetRateLimits() {
  hits.clear();
}
