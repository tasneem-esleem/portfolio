// Applies pending database migrations during the Vercel build, for PRODUCTION deploys only.
// Preview deploys (branches, pull requests) never touch the production database.
// `prisma migrate deploy` only runs committed migrations, never resets or drops data.
import { execSync } from "node:child_process";

if (process.env.VERCEL_ENV !== "production") {
  console.log(`[migrate] skipped (VERCEL_ENV=${process.env.VERCEL_ENV ?? "unset"})`);
  process.exit(0);
}

execSync("npx prisma migrate deploy", { stdio: "inherit" });
