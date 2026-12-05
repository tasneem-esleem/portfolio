import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** A URL-safe random token (32 bytes = 256 bits of entropy by default). */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/** SHA-256 as 64 hex characters. Used to store tokens without storing the tokens themselves. */
export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** Keyed hash (HMAC-SHA-256): stable for the same input, useless without the secret. */
export function hmac(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}

/** Compares two strings in constant time, so the comparison can't leak how much matched. */
export function safeEqual(a: string, b: string): boolean {
  // Hash both sides first: equal lengths for timingSafeEqual, and no length leak either.
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}
