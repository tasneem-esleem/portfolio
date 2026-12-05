import { describe, expect, it } from "vitest";
import { hitRateLimit } from "@/lib/server/rate-limit";
import { setupTestDb } from "./helpers";

const db = setupTestDb();
const rule = { limit: 3, windowMs: 60_000 };

describe("hitRateLimit", () => {
  it("allows up to the limit, then blocks", async () => {
    const results = [];
    for (let i = 0; i < 5; i++) results.push(await hitRateLimit(db, "t:a", rule));
    expect(results.map((r) => r.allowed)).toEqual([true, true, true, false, false]);
    expect(results.map((r) => r.count)).toEqual([1, 2, 3, 4, 5]);
  });

  it("keeps separate counters per key", async () => {
    for (let i = 0; i < 3; i++) await hitRateLimit(db, "t:a", rule);
    expect((await hitRateLimit(db, "t:a", rule)).allowed).toBe(false);
    expect((await hitRateLimit(db, "t:b", rule)).allowed).toBe(true);
  });

  it("starts a new window once the old one has passed", async () => {
    const t0 = new Date("2026-01-01T10:00:00Z");
    for (let i = 0; i < 4; i++) await hitRateLimit(db, "t:a", rule, t0);
    expect((await hitRateLimit(db, "t:a", rule, new Date(t0.getTime() + 30_000))).allowed).toBe(false);
    const later = await hitRateLimit(db, "t:a", rule, new Date(t0.getTime() + 60_000));
    expect(later).toMatchObject({ allowed: true, count: 1 });
    expect(later.resetAt.toISOString()).toBe("2026-01-01T10:02:00.000Z");
  });

  it("counts correctly under concurrent requests (no lost updates)", async () => {
    const results = await Promise.all(Array.from({ length: 20 }, () => hitRateLimit(db, "t:race", rule)));
    expect(results.filter((r) => r.allowed)).toHaveLength(3);
    expect(results.map((r) => r.count).sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
  });
});
