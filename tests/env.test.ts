import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/server/env";

const base = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  ADMIN_EMAIL: "owner@example.com",
  HASH_SECRET: "x".repeat(32),
};

describe("server environment", () => {
  it("accepts a minimal development setup", () => {
    expect(parseEnv({ ...base, NODE_ENV: "development" })).toMatchObject({ NODE_ENV: "development" });
  });

  it("treats empty values as unset (as .env.example ships them)", () => {
    const env = parseEnv({ ...base, RESEND_API_KEY: "", TURNSTILE_SECRET_KEY: "  ", CRON_SECRET: "" });
    expect(env.RESEND_API_KEY).toBeUndefined();
    expect(env.TURNSTILE_SECRET_KEY).toBeUndefined();
    expect(env.CRON_SECRET).toBeUndefined();
  });

  it("normalizes the admin address", () => {
    expect(parseEnv({ ...base, ADMIN_EMAIL: "  Owner@Example.COM " }).ADMIN_EMAIL).toBe("owner@example.com");
  });

  it("names the variable that is wrong", () => {
    expect(() => parseEnv({ ...base, HASH_SECRET: "short" })).toThrow(/HASH_SECRET/);
    expect(() => parseEnv({ ...base, DATABASE_URL: "mysql://x" })).toThrow(/DATABASE_URL/);
    expect(() => parseEnv({ ...base, RESEND_API_KEY: "sk_wrong" })).toThrow(/RESEND_API_KEY/);
  });

  it("explains common copy-paste mistakes without printing the value", () => {
    const fail = (extra: Record<string, string>) => {
      try {
        parseEnv({ ...base, ...extra });
      } catch (e) {
        return (e as Error).message;
      }
      throw new Error("expected parseEnv to throw");
    };
    expect(fail({ ADMIN_EMAIL: "<me@example.com>" })).toMatch(/ADMIN_EMAIL: .*wrapped in < >/);
    expect(fail({ RESEND_API_KEY: '"re_secret123"' })).toMatch(/RESEND_API_KEY: .*wrapped in quotes/);
    expect(fail({ ADMIN_EMAIL: "ADMIN_EMAIL=me@example.com" })).toMatch(/starts with a variable name/);
    expect(fail({ RESEND_API_KEY: "<re_secret123>" })).not.toContain("secret123");
  });

  it("requires email, bot protection and the cron secret in production", () => {
    const run = () => parseEnv({ ...base, NODE_ENV: "production" });
    expect(run).toThrow(/RESEND_API_KEY/);
    expect(run).toThrow(/TURNSTILE_SECRET_KEY/);
    expect(run).toThrow(/NEXT_PUBLIC_TURNSTILE_SITE_KEY/);
    expect(run).toThrow(/CRON_SECRET/);
    expect(
      parseEnv({
        ...base,
        NODE_ENV: "production",
        RESEND_API_KEY: "re_123",
        TURNSTILE_SECRET_KEY: "secret",
        NEXT_PUBLIC_TURNSTILE_SITE_KEY: "site",
        CRON_SECRET: "c".repeat(16),
      }).NODE_ENV,
    ).toBe("production");
  });
});
