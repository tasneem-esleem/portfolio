import "server-only";
import type { Db } from "./db";

export interface RateLimitRule {
  /** How many hits are allowed per window. */
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  /** Hits counted in the current window, including this one. */
  count: number;
  resetAt: Date;
}

/**
 * Fixed-window rate limiter backed by Postgres.
 *
 * One atomic statement does the whole job: it inserts the counter or, if it exists,
 * either increments it or restarts it when its window has passed. The row lock taken by
 * ON CONFLICT makes concurrent requests count correctly (no read-then-write race), and
 * there is no extra service (Redis) to run for a site this size.
 */
export async function hitRateLimit(db: Db, key: string, rule: RateLimitRule, now = new Date()): Promise<RateLimitResult> {
  const expiredBefore = new Date(now.getTime() - rule.windowMs);
  const rows = await db.$queryRaw<{ count: number; window_start: Date }[]>`
    INSERT INTO rate_limits (key, window_start, count)
    VALUES (${key}, ${now}, 1)
    ON CONFLICT (key) DO UPDATE SET
      count        = CASE WHEN rate_limits.window_start <= ${expiredBefore} THEN 1 ELSE rate_limits.count + 1 END,
      window_start = CASE WHEN rate_limits.window_start <= ${expiredBefore} THEN ${now} ELSE rate_limits.window_start END
    RETURNING count, window_start
  `;
  const { count, window_start } = rows[0];
  return {
    allowed: count <= rule.limit,
    count,
    resetAt: new Date(new Date(window_start).getTime() + rule.windowMs),
  };
}

export const RATE_LIMITS = {
  /** Contact form: 5 messages per hour from one IP. */
  contact: { limit: 5, windowMs: 60 * 60 * 1000 },
  /** Sign-in link requests: 5 per 15 minutes from one IP. */
  loginIp: { limit: 5, windowMs: 15 * 60 * 1000 },
  /** Sign-in links actually emailed: 10 per hour in total, so nobody can flood the inbox. */
  loginEmail: { limit: 10, windowMs: 60 * 60 * 1000 },
  /** Sign-in link confirmations: 10 per 15 minutes from one IP (slows token guessing even further). */
  loginVerify: { limit: 10, windowMs: 15 * 60 * 1000 },
} satisfies Record<string, RateLimitRule>;
