import "server-only";
import { after } from "next/server";
import { getSiteUrl } from "@/lib/site-url";
import { getDb } from "./db";
import { consoleSender, resendSender, type EmailSender } from "./email";
import { getEnv } from "./env";
import { devCaptchaVerifier, turnstileVerifier, type CaptchaVerifier } from "./turnstile";

/**
 * Wires the real services together for the running app. The services themselves take
 * these as parameters, which is what lets the tests swap in fakes.
 */
export function appDeps(): {
  db: ReturnType<typeof getDb>;
  email: EmailSender;
  verifyCaptcha: CaptchaVerifier;
  adminEmail: string;
  siteUrl: string;
  defer: (task: () => Promise<void>) => void;
} {
  const env = getEnv();
  return {
    db: getDb(),
    email: env.RESEND_API_KEY ? resendSender(env.RESEND_API_KEY, env.EMAIL_FROM) : consoleSender,
    verifyCaptcha: env.TURNSTILE_SECRET_KEY ? turnstileVerifier(env.TURNSTILE_SECRET_KEY) : devCaptchaVerifier,
    adminEmail: env.ADMIN_EMAIL,
    siteUrl: getSiteUrl(),
    defer: (task) => after(task),
  };
}
