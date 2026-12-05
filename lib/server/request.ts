import "server-only";
import { headers } from "next/headers";
import { hmac } from "./crypto";
import { getEnv } from "./env";
import { clientIpFrom } from "./ip";

export interface RequestInfo {
  ip: string | null;
  /** HMAC of the IP: what gets stored and rate limited, never the IP itself. */
  ipHash: string | null;
  userAgent: string | null;
}

export async function getRequestInfo(): Promise<RequestInfo> {
  const h = await headers();
  const ip = clientIpFrom(h);
  return {
    ip,
    ipHash: ip ? hmac(ip, getEnv().HASH_SECRET) : null,
    userAgent: h.get("user-agent"),
  };
}
