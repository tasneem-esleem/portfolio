"use server";

import type { ContactResult } from "@/lib/contact";
import { submitContact } from "@/lib/server/contact-service";
import { appDeps } from "@/lib/server/deps";
import { getRequestInfo } from "@/lib/server/request";

/**
 * Contact form endpoint. A public, unauthenticated Server Action: everything it receives is
 * untrusted, and every check lives in submitContact. Next.js adds the CSRF (Origin) check and
 * the 1 MB body limit on top.
 */
export async function sendContactMessage(_prev: ContactResult | null, formData: FormData): Promise<ContactResult> {
  const str = (key: string) => {
    const v = formData.get(key);
    return typeof v === "string" ? v : "";
  };
  try {
    const info = await getRequestInfo();
    return await submitContact(
      {
        fields: { name: str("name"), email: str("email"), message: str("message"), locale: str("locale") },
        honeypot: str("hp_check"),
        captchaToken: str("cf-turnstile-response"),
        ip: info.ip,
        ipHash: info.ipHash,
        userAgent: info.userAgent,
      },
      appDeps(),
    );
  } catch (error) {
    // e.g. the database is unreachable: log the details, tell the visitor something useful
    console.error("[contact] unexpected failure", error);
    return { ok: false, error: "server" };
  }
}
