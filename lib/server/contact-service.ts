import "server-only";
import { parseContact, type ContactResult } from "@/lib/contact";
import type { Db } from "./db";
import type { EmailSender } from "./email";
import { contactNotification } from "./email-templates";
import { hitRateLimit, RATE_LIMITS } from "./rate-limit";
import type { CaptchaVerifier } from "./turnstile";

export interface ContactRequest {
  /** Raw form values (untrusted). */
  fields: Record<string, unknown>;
  /** The hidden "website" field: people never see it, bots fill it in. */
  honeypot: string;
  captchaToken: string;
  /** Already hashed by the caller; may be missing locally. */
  ipHash: string | null;
  ip: string | null;
  userAgent: string | null;
}

export interface ContactDeps {
  db: Db;
  email: EmailSender;
  verifyCaptcha: CaptchaVerifier;
  adminEmail: string;
  /** Public site address, for the "open in inbox" link. */
  siteUrl: string;
  /** Runs work after the response is sent (Next's `after` in the app, immediate in tests). */
  defer: (task: () => Promise<void>) => void;
}

/**
 * Handles one contact form submission, cheapest checks first:
 * honeypot → validation → rate limit → bot check → save → notify (after responding).
 * The message is saved before any email is attempted, so an email outage never loses it.
 */
export async function submitContact(req: ContactRequest, deps: ContactDeps): Promise<ContactResult> {
  // 1. Bots that fill the hidden field get a fake success, so they learn nothing.
  if (req.honeypot.trim() !== "") return { ok: true };

  // 2. Shape and limits.
  const parsed = parseContact(req.fields);
  if (!parsed.ok) return { ok: false, error: "invalid", fields: parsed.fields };

  // 3. Per-IP rate limit (only valid submissions count, so typos don't use up the quota).
  if (req.ipHash) {
    const rl = await hitRateLimit(deps.db, `contact:${req.ipHash}`, RATE_LIMITS.contact);
    if (!rl.allowed) return { ok: false, error: "rate_limited" };
  }

  // 4. Cloudflare Turnstile.
  if (!(await deps.verifyCaptcha(req.captchaToken, req.ip ?? undefined))) {
    return { ok: false, error: "captcha" };
  }

  // 5. Save.
  const { name, email, message, locale } = parsed.data;
  let id: string;
  try {
    const row = await deps.db.contactMessage.create({
      data: { name, email, body: message, locale, ipHash: req.ipHash, userAgent: req.userAgent?.slice(0, 300) ?? null },
      select: { id: true },
    });
    id = row.id;
  } catch (error) {
    console.error("[contact] could not save the message", error);
    return { ok: false, error: "server" };
  }

  // 6. Email notification, after the visitor already has their answer.
  deps.defer(async () => {
    try {
      await deps.email.send({
        ...contactNotification({ id, name, email, message, locale, siteUrl: deps.siteUrl }),
        to: deps.adminEmail,
        replyTo: email,
        idempotencyKey: `contact-${id}`,
      });
      await deps.db.contactMessage.update({ where: { id }, data: { notifiedAt: new Date() } });
    } catch (error) {
      // the message is safe in the database and shows in /admin; this only means no email went out
      console.error(`[contact] notification email failed for message ${id}`, error);
    }
  });

  return { ok: true };
}
