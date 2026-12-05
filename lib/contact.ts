import { z } from "zod";

/**
 * The contact form contract, shared by the browser (instant feedback) and the
 * server (the real check). Limits match the database columns.
 */
export const CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  message: { min: 10, max: 5000 },
} as const;

export const contactSchema = z.object({
  name: z.string().trim().min(CONTACT_LIMITS.name.min).max(CONTACT_LIMITS.name.max),
  // trim first, then check the format (so " me@site.com " is accepted and stored clean)
  email: z.string().trim().toLowerCase().max(CONTACT_LIMITS.email.max).pipe(z.email()),
  message: z.string().trim().min(CONTACT_LIMITS.message.min).max(CONTACT_LIMITS.message.max),
  // set by the page itself, not typed by the visitor: anything unexpected falls back to English
  locale: z.enum(["en", "ar"]).catch("en"),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = "name" | "email" | "message";

/** What the form gets back. Error codes, not sentences: the UI words them in the visitor's language. */
export type ContactResult =
  | { ok: true }
  | { ok: false; error: "invalid"; fields: ContactField[] }
  | { ok: false; error: "rate_limited" | "captcha" | "server" };

/** Validates raw form values; returns the clean input or the list of fields to fix. */
export function parseContact(
  raw: Record<string, unknown>,
): { ok: true; data: ContactInput } | { ok: false; fields: ContactField[] } {
  const parsed = contactSchema.safeParse(raw);
  if (parsed.success) return { ok: true, data: parsed.data };
  const fields = new Set<ContactField>();
  for (const issue of parsed.error.issues) {
    const f = issue.path[0];
    if (f === "name" || f === "email" || f === "message") fields.add(f);
  }
  return { ok: false, fields: [...fields] };
}
