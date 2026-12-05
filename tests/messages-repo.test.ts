import { describe, expect, it } from "vitest";
import { cleanupExpired } from "@/lib/server/cleanup";
import { deleteMessage, getMessage, listMessages, markRead, PAGE_SIZE, setStatus } from "@/lib/server/messages-repo";
import { setupTestDb } from "./helpers";

const db = setupTestDb();

async function seed(n: number, status: "NEW" | "READ" | "ARCHIVED" = "NEW") {
  for (let i = 0; i < n; i++) {
    await db.contactMessage.create({
      data: { name: `P${i}`, email: `p${i}@x.com`, body: `Message number ${i}`, locale: "en", status, ipHash: "f".repeat(64), userAgent: "UA" },
    });
  }
}

describe("inbox queries", () => {
  it("lists by status, newest first, with counts for every tab", async () => {
    await seed(3);
    await seed(2, "ARCHIVED");
    const r = await listMessages(db, { status: "NEW", page: 1 });
    expect(r.items.map((m) => m.name)).toEqual(["P2", "P1", "P0"]);
    expect(r.counts).toEqual({ NEW: 3, READ: 0, ARCHIVED: 2 });
    expect(r.total).toBe(3);
  });

  it("paginates", async () => {
    await seed(PAGE_SIZE + 3);
    expect((await listMessages(db, { status: "NEW", page: 1 })).items).toHaveLength(PAGE_SIZE);
    expect((await listMessages(db, { status: "NEW", page: 2 })).items).toHaveLength(3);
    expect((await listMessages(db, { status: "NEW", page: -4 })).items).toHaveLength(PAGE_SIZE); // clamped to page 1
  });

  it("returns only what the UI needs (no IP hash or user agent)", async () => {
    await seed(1);
    const [item] = (await listMessages(db, { status: "NEW", page: 1 })).items;
    expect(Object.keys(item).sort()).toEqual(["createdAt", "email", "id", "locale", "name", "preview", "status"]);
    const detail = await getMessage(db, item.id);
    expect(detail).not.toHaveProperty("ipHash");
    expect(detail).not.toHaveProperty("userAgent");
  });

  it("returns null for unknown or malformed ids", async () => {
    expect(await getMessage(db, "not-a-uuid")).toBeNull();
    expect(await getMessage(db, "0192f0c5-0000-7000-8000-000000000000")).toBeNull();
  });

  it("marks only new messages as read", async () => {
    await seed(1);
    await seed(1, "ARCHIVED");
    const all = await db.contactMessage.findMany();
    for (const m of all) await markRead(db, m.id);
    const after = await db.contactMessage.findMany({ orderBy: { name: "asc" } });
    expect(after.map((m) => m.status).sort()).toEqual(["ARCHIVED", "READ"]);
  });

  it("moves messages between tabs, and clears read time when marked new", async () => {
    await seed(1);
    const { id } = await db.contactMessage.findFirstOrThrow();
    await markRead(db, id);
    expect(await setStatus(db, id, "ARCHIVED")).toBe(true);
    expect(await setStatus(db, id, "NEW")).toBe(true);
    const m = await db.contactMessage.findUniqueOrThrow({ where: { id } });
    expect(m.status).toBe("NEW");
    expect(m.readAt).toBeNull();
  });

  it("deletes", async () => {
    await seed(1);
    const { id } = await db.contactMessage.findFirstOrThrow();
    expect(await deleteMessage(db, id)).toBe(true);
    expect(await deleteMessage(db, id)).toBe(false);
  });
});

describe("cleanup", () => {
  it("removes expired sessions, old tokens and stale counters, never messages", async () => {
    const now = new Date("2026-06-01T12:00:00Z");
    const hour = 60 * 60 * 1000;
    await seed(1);
    await db.session.createMany({
      data: [
        { tokenHash: "1".repeat(64), expiresAt: new Date(now.getTime() - hour) },
        { tokenHash: "2".repeat(64), expiresAt: new Date(now.getTime() + hour) },
      ],
    });
    await db.loginToken.createMany({
      data: [
        { tokenHash: "3".repeat(64), expiresAt: new Date(now.getTime() - 48 * hour) },
        { tokenHash: "4".repeat(64), expiresAt: new Date(now.getTime() - hour) }, // expired, but kept a day for auditing
      ],
    });
    await db.rateLimit.createMany({
      data: [
        { key: "old", windowStart: new Date(now.getTime() - 48 * hour), count: 3 },
        { key: "new", windowStart: new Date(now.getTime() - hour), count: 1 },
      ],
    });

    expect(await cleanupExpired(db, now)).toEqual({ sessions: 1, loginTokens: 1, rateLimits: 1 });
    expect(await db.contactMessage.count()).toBe(1);
  });
});
