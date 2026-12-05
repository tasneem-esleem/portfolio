import "server-only";
import { z } from "zod";
import { randomToken, safeEqual, sha256 } from "./crypto";
import type { Db } from "./db";
import type { EmailSender } from "./email";
import { loginLink } from "./email-templates";
import { hitRateLimit, RATE_LIMITS } from "./rate-limit";

/**
 * Passwordless sign-in for the single admin:
 *   1. requestLoginLink: if the address is ADMIN_EMAIL, email a one-time link.
 *   2. consumeLoginToken: the link's page posts the token back; it is valid once, for 15 minutes.
 *   3. createSession: a random session token goes in an HttpOnly cookie.
 * Tokens are never stored, only their SHA-256 hashes: a database leak can't be used to sign in.
 */

export const LOGIN_TOKEN_TTL_MINUTES = 15;
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type LoginRequestResult = { ok: true } | { ok: false; error: "invalid" | "rate_limited" | "server" };

export async function requestLoginLink(
  input: { email: unknown; ipHash: string | null },
  deps: { db: Db; email: EmailSender; adminEmail: string; siteUrl: string },
): Promise<LoginRequestResult> {
  const parsed = z.string().trim().toLowerCase().max(254).pipe(z.email()).safeParse(input.email);
  if (!parsed.success) return { ok: false, error: "invalid" };

  if (input.ipHash) {
    const rl = await hitRateLimit(deps.db, `login:${input.ipHash}`, RATE_LIMITS.loginIp);
    if (!rl.allowed) return { ok: false, error: "rate_limited" };
  }

  // Same answer whether or not this is the admin's address.
  if (!safeEqual(parsed.data, deps.adminEmail)) return { ok: true };

  // A global cap on links sent, so nobody can flood the admin's inbox from many IPs.
  const sent = await hitRateLimit(deps.db, "login-email:admin", RATE_LIMITS.loginEmail);
  if (!sent.allowed) return { ok: true };

  const token = randomToken();
  await deps.db.loginToken.create({
    data: { tokenHash: sha256(token), expiresAt: new Date(Date.now() + LOGIN_TOKEN_TTL_MINUTES * 60 * 1000) },
  });

  // The token travels in the URL fragment (#...), which browsers never send to servers,
  // so it can't end up in access logs or Referer headers.
  const url = `${deps.siteUrl}/admin/login/verify#${token}`;
  try {
    await deps.email.send({ ...loginLink({ url, minutes: LOGIN_TOKEN_TTL_MINUTES }), to: deps.adminEmail });
  } catch (error) {
    console.error("[auth] could not send the sign-in email", error);
    return { ok: false, error: "server" };
  }
  return { ok: true };
}

/** Marks the token used if, and only if, it exists, is unused and hasn't expired. Atomic: works once. */
export async function consumeLoginToken(db: Db, token: unknown, now = new Date()): Promise<boolean> {
  if (typeof token !== "string" || token.length < 20 || token.length > 200) return false;
  const { count } = await db.loginToken.updateMany({
    where: { tokenHash: sha256(token), usedAt: null, expiresAt: { gt: now } },
    data: { usedAt: now },
  });
  return count === 1;
}

export async function createSession(db: Db, userAgent: string | null): Promise<{ token: string; expiresAt: Date }> {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.session.create({ data: { tokenHash: sha256(token), expiresAt, userAgent: userAgent?.slice(0, 300) ?? null } });
  return { token, expiresAt };
}

/** The session for this token, if it exists and hasn't expired. */
export async function findSession(db: Db, token: string, now = new Date()): Promise<{ id: string; expiresAt: Date } | null> {
  if (!token || token.length > 200) return null;
  return db.session.findFirst({
    where: { tokenHash: sha256(token), expiresAt: { gt: now } },
    select: { id: true, expiresAt: true },
  });
}

export async function deleteSession(db: Db, token: string): Promise<void> {
  if (!token || token.length > 200) return;
  await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
}
