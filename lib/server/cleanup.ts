import "server-only";
import type { Db } from "./db";

const DAY = 24 * 60 * 60 * 1000;

/**
 * Removes data that is no longer useful: expired sessions, old sign-in tokens and stale
 * rate-limit counters. Messages are never deleted automatically. Runs daily (vercel.json).
 */
export async function cleanupExpired(db: Db, now = new Date()) {
  const dayAgo = new Date(now.getTime() - DAY);
  const [sessions, loginTokens, rateLimits] = await Promise.all([
    db.session.deleteMany({ where: { expiresAt: { lt: now } } }),
    db.loginToken.deleteMany({ where: { expiresAt: { lt: dayAgo } } }),
    db.rateLimit.deleteMany({ where: { windowStart: { lt: dayAgo } } }),
  ]);
  return { sessions: sessions.count, loginTokens: loginTokens.count, rateLimits: rateLimits.count };
}
