import "server-only";

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
  /** Replies go here (the visitor's address for contact messages). */
  replyTo?: string;
  /** Same key = same email: retries can never send a duplicate. */
  idempotencyKey?: string;
}

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

/** Sends through Resend's REST API (no SDK needed for one endpoint). */
export function resendSender(apiKey: string, from: string, fetchImpl: typeof fetch = fetch): EmailSender {
  return {
    async send(m) {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      };
      if (m.idempotencyKey) headers["Idempotency-Key"] = m.idempotencyKey;
      const res = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers,
        body: JSON.stringify({ from, to: [m.to], subject: m.subject, text: m.text, html: m.html, reply_to: m.replyTo }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) {
        // the response body explains the failure (bad key, unverified sender...) without containing secrets
        const detail = await res.text().catch(() => "");
        throw new Error(`Resend responded ${res.status}: ${detail.slice(0, 500)}`);
      }
    },
  };
}

/** Local development without an API key: prints the email instead of sending it. */
export const consoleSender: EmailSender = {
  async send(m) {
    console.info(`\n[email] to: ${m.to}\n[email] subject: ${m.subject}\n${m.text}\n`);
  },
};

/** Escapes text for safe use inside HTML (visitor input is never trusted as markup). */
export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
