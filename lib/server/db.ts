import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { getEnv } from "./env";

export type Db = PrismaClient;

export function createDb(connectionString: string): Db {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

// One client per server instance. In development, hot reloads would otherwise open
// a new connection pool on every edit, so it is kept on globalThis there.
const globalForDb = globalThis as unknown as { __db?: Db };

/** The shared database client (created lazily, so builds don't need a database). */
export function getDb(): Db {
  if (!globalForDb.__db) globalForDb.__db = createDb(getEnv().DATABASE_URL);
  return globalForDb.__db;
}
