/**
 * The admin session cookie's name. In production it uses the `__Host-` prefix, which makes
 * browsers insist on Secure, Path=/ and no Domain (it can't be set by a subdomain or over http).
 * Shared by the server code and proxy.ts, so it lives outside lib/server.
 */
export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-admin_session" : "admin_session";
