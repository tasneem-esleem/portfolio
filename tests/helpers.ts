import "dotenv/config";
import { afterAll, beforeEach } from "vitest";
import { createDb, type Db } from "@/lib/server/db";
import type { EmailMessage, EmailSender } from "@/lib/server/email";

/** A client for the test database, emptied before every test of the file that calls this. */
export function setupTestDb(): Db {
  const db = createDb(process.env.TEST_DATABASE_URL!);
  beforeEach(async () => {
    await db.$executeRawUnsafe(
      "TRUNCATE contact_messages, login_tokens, sessions, rate_limits RESTART IDENTITY CASCADE",
    );
  });
  afterAll(async () => {
    await db.$disconnect();
  });
  return db;
}

/** Records emails instead of sending them; can be told to fail. */
export function fakeEmail(opts: { fail?: boolean } = {}): EmailSender & { sent: EmailMessage[] } {
  const sent: EmailMessage[] = [];
  return {
    sent,
    async send(m) {
      if (opts.fail) throw new Error("email provider is down");
      sent.push(m);
    },
  };
}

/** Collects deferred tasks so a test can run them when it wants (like Next's `after`). */
export function deferQueue() {
  const tasks: (() => Promise<void>)[] = [];
  return {
    defer: (t: () => Promise<void>) => void tasks.push(t),
    flush: async () => {
      while (tasks.length) await tasks.shift()!();
    },
    get size() {
      return tasks.length;
    },
  };
}
