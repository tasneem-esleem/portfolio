import "server-only";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type CaptchaVerifier = (token: string, ip?: string) => Promise<boolean>;

/**
 * Checks a Cloudflare Turnstile token with Cloudflare (tokens are single-use and expire
 * after a few minutes). Fails closed: a network error or timeout counts as "not verified".
 */
export function turnstileVerifier(secret: string, fetchImpl: typeof fetch = fetch): CaptchaVerifier {
  return async (token, ip) => {
    if (!token || token.length > 2048) return false;
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    try {
      const res = await fetchImpl(VERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(5000) });
      if (!res.ok) return false;
      const data = (await res.json()) as { success?: boolean };
      return data.success === true;
    } catch (error) {
      console.error("[turnstile] verification request failed", error);
      return false;
    }
  };
}

/** Used only when no secret is configured (local development): always passes, says so once. */
export const devCaptchaVerifier: CaptchaVerifier = async () => {
  if (!warned) {
    console.warn("[turnstile] TURNSTILE_SECRET_KEY is not set: skipping the bot check (development only)");
    warned = true;
  }
  return true;
};
let warned = false;
