import { describe, expect, it } from "vitest";
import { submitContact, type ContactDeps, type ContactRequest } from "@/lib/server/contact-service";
import type { Db } from "@/lib/server/db";
import { deferQueue, fakeEmail, setupTestDb } from "./helpers";

const db = setupTestDb();

const request = (patch: Partial<ContactRequest> = {}): ContactRequest => ({
  fields: { name: "Sara Ahmad", email: "Sara@Example.com", message: "I'd like a landing page for my shop.", locale: "ar" },
  honeypot: "",
  captchaToken: "token",
  ip: "1.2.3.4",
  ipHash: "a".repeat(64),
  userAgent: "Vitest",
  ...patch,
});

function setup(opts: { captcha?: boolean; emailFails?: boolean } = {}) {
  const email = fakeEmail({ fail: opts.emailFails });
  const queue = deferQueue();
  const deps: ContactDeps = {
    db,
    email,
    verifyCaptcha: async () => opts.captcha ?? true,
    adminEmail: "owner@example.com",
    siteUrl: "https://site.test",
    defer: queue.defer,
  };
  return { deps, email, queue };
}

describe("submitContact", () => {
  it("saves a valid message, then emails the owner after responding", async () => {
    const { deps, email, queue } = setup();
    expect(await submitContact(request(), deps)).toEqual({ ok: true });

    const rows = await db.contactMessage.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: "Sara Ahmad", email: "sara@example.com", locale: "ar", status: "NEW", notifiedAt: null });

    // nothing is sent until the response is done
    expect(email.sent).toHaveLength(0);
    await queue.flush();
    expect(email.sent).toHaveLength(1);
    expect(email.sent[0]).toMatchObject({ to: "owner@example.com", replyTo: "sara@example.com", idempotencyKey: `contact-${rows[0].id}` });
    expect((await db.contactMessage.findUniqueOrThrow({ where: { id: rows[0].id } })).notifiedAt).not.toBeNull();
  });

  it("keeps the message when the email provider is down", async () => {
    const { deps, queue } = setup({ emailFails: true });
    expect(await submitContact(request(), deps)).toEqual({ ok: true });
    await queue.flush();
    const rows = await db.contactMessage.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0].notifiedAt).toBeNull();
  });

  it("gives bots that fill the honeypot a fake success, and saves nothing", async () => {
    const { deps, queue } = setup();
    expect(await submitContact(request({ honeypot: "https://spam.example" }), deps)).toEqual({ ok: true });
    expect(await db.contactMessage.count()).toBe(0);
    expect(queue.size).toBe(0);
  });

  it("returns the invalid fields and saves nothing", async () => {
    const { deps } = setup();
    const r = await submitContact(request({ fields: { name: "S", email: "nope", message: "Long enough message", locale: "en" } }), deps);
    expect(r).toEqual({ ok: false, error: "invalid", fields: ["name", "email"] });
    expect(await db.contactMessage.count()).toBe(0);
  });

  it("refuses when the bot check fails", async () => {
    const { deps } = setup({ captcha: false });
    expect(await submitContact(request(), deps)).toEqual({ ok: false, error: "captcha" });
    expect(await db.contactMessage.count()).toBe(0);
  });

  it("limits one IP to 5 messages an hour", async () => {
    const { deps } = setup();
    for (let i = 0; i < 5; i++) expect((await submitContact(request(), deps)).ok).toBe(true);
    expect(await submitContact(request(), deps)).toEqual({ ok: false, error: "rate_limited" });
    // another visitor is unaffected
    expect((await submitContact(request({ ipHash: "b".repeat(64) }), deps)).ok).toBe(true);
    expect(await db.contactMessage.count()).toBe(6);
  });

  it("answers with a server error, not a crash, when the database fails", async () => {
    const { deps } = setup();
    const brokenDb = {
      contactMessage: {
        create: async () => {
          throw new Error("connection refused");
        },
      },
    } as unknown as Db;
    expect(await submitContact(request({ ipHash: null }), { ...deps, db: brokenDb })).toEqual({ ok: false, error: "server" });
  });
});
