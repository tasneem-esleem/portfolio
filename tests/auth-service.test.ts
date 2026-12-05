import { describe, expect, it } from "vitest";
import { consumeLoginToken, createSession, deleteSession, findSession, requestLoginLink } from "@/lib/server/auth-service";
import { sha256 } from "@/lib/server/crypto";
import { fakeEmail, setupTestDb } from "./helpers";

const db = setupTestDb();
const ADMIN = "owner@example.com";

function deps() {
  const email = fakeEmail();
  return { email, d: { db, email, adminEmail: ADMIN, siteUrl: "https://site.test" } };
}

/** Pulls the token out of the emailed link (it's after the #). */
const tokenFrom = (text: string) => text.match(/#([A-Za-z0-9_-]+)/)![1];

describe("sign-in links", () => {
  it("emails a one-time link to the admin (address matched case-insensitively)", async () => {
    const { email, d } = deps();
    expect(await requestLoginLink({ email: "  Owner@Example.com ", ipHash: "ip1" }, d)).toEqual({ ok: true });
    expect(email.sent).toHaveLength(1);
    expect(email.sent[0].to).toBe(ADMIN);
    expect(email.sent[0].text).toMatch(/^https:\/\/site\.test\/admin\/login\/verify#/m);

    // only the hash is stored
    const token = tokenFrom(email.sent[0].text);
    const row = await db.loginToken.findFirstOrThrow();
    expect(row.tokenHash).toBe(sha256(token));
    expect(row.tokenHash).not.toContain(token);
  });

  it("answers the same for any other address, and sends nothing", async () => {
    const { email, d } = deps();
    expect(await requestLoginLink({ email: "stranger@example.com", ipHash: "ip1" }, d)).toEqual({ ok: true });
    expect(email.sent).toHaveLength(0);
    expect(await db.loginToken.count()).toBe(0);
  });

  it("rejects malformed input", async () => {
    const { d } = deps();
    expect(await requestLoginLink({ email: "nope", ipHash: "ip1" }, d)).toEqual({ ok: false, error: "invalid" });
    expect(await requestLoginLink({ email: null, ipHash: "ip1" }, d)).toEqual({ ok: false, error: "invalid" });
  });

  it("limits requests per IP", async () => {
    const { d } = deps();
    for (let i = 0; i < 5; i++) await requestLoginLink({ email: "x@example.com", ipHash: "ip1" }, d);
    expect(await requestLoginLink({ email: ADMIN, ipHash: "ip1" }, d)).toEqual({ ok: false, error: "rate_limited" });
  });

  it("caps how many links are emailed in total, whatever the IP", async () => {
    const { email, d } = deps();
    for (let i = 0; i < 12; i++) await requestLoginLink({ email: ADMIN, ipHash: `ip-${i}` }, d);
    expect(email.sent).toHaveLength(10);
  });

  it("works exactly once", async () => {
    const { email, d } = deps();
    await requestLoginLink({ email: ADMIN, ipHash: "ip1" }, d);
    const token = tokenFrom(email.sent[0].text);
    expect(await consumeLoginToken(db, token)).toBe(true);
    expect(await consumeLoginToken(db, token)).toBe(false);
  });

  it("can't be used twice even by simultaneous requests", async () => {
    const { email, d } = deps();
    await requestLoginLink({ email: ADMIN, ipHash: "ip1" }, d);
    const token = tokenFrom(email.sent[0].text);
    const results = await Promise.all(Array.from({ length: 10 }, () => consumeLoginToken(db, token)));
    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it("expires after 15 minutes", async () => {
    const { email, d } = deps();
    await requestLoginLink({ email: ADMIN, ipHash: "ip1" }, d);
    const token = tokenFrom(email.sent[0].text);
    expect(await consumeLoginToken(db, token, new Date(Date.now() + 16 * 60 * 1000))).toBe(false);
    expect(await consumeLoginToken(db, token)).toBe(true); // still fine now
  });

  it("rejects made-up tokens", async () => {
    expect(await consumeLoginToken(db, "x".repeat(43))).toBe(false);
    expect(await consumeLoginToken(db, "")).toBe(false);
    expect(await consumeLoginToken(db, 12345)).toBe(false);
  });
});

describe("sessions", () => {
  it("finds a live session by its token, and only by its token", async () => {
    const { token } = await createSession(db, "Vitest");
    expect(await findSession(db, token)).not.toBeNull();
    expect(await findSession(db, `${token}x`)).toBeNull();
    expect((await db.session.findFirstOrThrow()).tokenHash).toBe(sha256(token));
  });

  it("ignores expired sessions", async () => {
    const { token, expiresAt } = await createSession(db, null);
    expect(await findSession(db, token, new Date(expiresAt.getTime() + 1))).toBeNull();
  });

  it("signs out by deleting the session", async () => {
    const { token } = await createSession(db, null);
    await deleteSession(db, token);
    expect(await findSession(db, token)).toBeNull();
  });
});
