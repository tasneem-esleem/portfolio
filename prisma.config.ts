import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma 7 reads the connection URL from here, not from schema.prisma.
// Migrations need a direct (non-pooled) connection. Neon's Vercel integration provides one
// as DATABASE_URL_UNPOOLED; locally, DATABASE_URL is already direct.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "" },
});
