import { execSync } from "node:child_process";
import "dotenv/config";

/**
 * Before the suite: bring the TEST database up to date with `prisma migrate deploy`, the same
 * non-destructive command production uses, so tests run against the schema production gets.
 * Each test file empties the tables itself (see setupTestDb). Refuses to run against anything
 * that isn't clearly a test database.
 */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("TEST_DATABASE_URL is not set (see .env.example)");
  if (!/test/i.test(new URL(url).pathname)) {
    throw new Error(`Refusing to use "${url}": the test database name must contain "test".`);
  }
  // Both variables are overridden: prisma.config.ts prefers DATABASE_URL_UNPOOLED, and a
  // `vercel env pull` could have put a production URL there.
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: url, DATABASE_URL_UNPOOLED: url },
  });
}
