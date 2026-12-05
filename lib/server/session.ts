import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { findSession } from "./auth-service";
import { getDb } from "./db";

/** Data Access Layer for the admin session: every protected read and action goes through here. */

export async function setSessionCookie(token: string, expiresAt: Date) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // not readable from JavaScript
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // not sent on cross-site POSTs
    path: "/",
    expires: expiresAt,
  });
}

export async function readSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The current admin session, checked against the database (memoized per render). */
export const getAdminSession = cache(async () => {
  const token = await readSessionToken();
  if (!token) return null;
  return findSession(getDb(), token);
});

/** For pages and actions that need the admin: sends everyone else to the sign-in page. */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
