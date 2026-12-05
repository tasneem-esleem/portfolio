import "server-only";
import { z } from "zod";

/**
 * Server configuration, validated once on first use.
 * A missing or malformed variable fails loudly with the variable's name,
 * instead of surfacing later as a confusing runtime error.
 * See .env.example for what each variable is.
 */
const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, "must be a postgres:// connection string"),
    /** The only address allowed to sign in to /admin; contact notifications go here too. */
    ADMIN_EMAIL: z.email().transform((v) => v.trim().toLowerCase()),
    EMAIL_FROM: z.string().min(3).default("Portfolio <onboarding@resend.dev>"),
    RESEND_API_KEY: z.string().startsWith("re_").optional(),
    TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
    /** Read by the browser (inlined at build time); checked here so a missing key fails loudly. */
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1).optional(),
    /** Secret for hashing IP addresses (HMAC). At least 32 characters. */
    HASH_SECRET: z.string().min(32, "must be at least 32 characters"),
    /** Vercel Cron sends it as a Bearer token to /api/cron/cleanup. */
    CRON_SECRET: z.string().min(16).optional(),
  })
  .superRefine((env, ctx) => {
    // In production, email and bot protection are not optional.
    if (env.NODE_ENV !== "production") return;
    const required = ["RESEND_API_KEY", "TURNSTILE_SECRET_KEY", "NEXT_PUBLIC_TURNSTILE_SITE_KEY", "CRON_SECRET"] as const;
    for (const key of required) {
      if (!env[key]) ctx.addIssue({ code: "custom", path: [key], message: "is required in production" });
    }
  });

export type ServerEnv = z.infer<typeof schema>;

/**
 * Validates a set of variables. Values are trimmed, and empty ones count as unset:
 * `RESEND_API_KEY=` in a .env file (or an empty field in a hosting dashboard) means "not set",
 * not "set to an empty string".
 */
export function parseEnv(source: Record<string, string | undefined>): ServerEnv {
  const cleaned: Record<string, string> = {};
  for (const [key, value] of Object.entries(source)) {
    const v = value?.trim();
    if (v) cleaned[key] = v;
  }
  const parsed = schema.safeParse(cleaned);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((i) => {
        const key = String(i.path[0] ?? "");
        const hint = valueHint(cleaned[key]);
        return `  - ${i.path.join(".")}: ${i.message}${hint ? ` (${hint})` : ""}`;
      })
      .join("\n");
    throw new Error(`Invalid server environment variables:\n${problems}`);
  }
  return parsed.data;
}

/**
 * Spots the usual copy-paste mistakes in a rejected value, without printing the value itself
 * (these are often secrets and end up in logs).
 */
function valueHint(value: string | undefined): string | null {
  if (value === undefined) return null;
  if (/^["'`][^]*["'`]$/.test(value)) return "the value is wrapped in quotes: remove them";
  if (/^<[^]*>$/.test(value)) return "the value is wrapped in < >: remove them";
  if (/^[A-Z][A-Z0-9_]*=/.test(value)) return "the value starts with a variable name and '=': keep only what comes after '='";
  if (/\s/.test(value)) return "the value contains spaces or line breaks";
  return null;
}

let cached: ServerEnv | undefined;

/** The validated server environment (parsed once, on first use). */
export function getEnv(): ServerEnv {
  cached ??= parseEnv(process.env);
  return cached;
}
