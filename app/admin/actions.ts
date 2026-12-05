"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { consumeLoginToken, createSession, deleteSession, requestLoginLink, type LoginRequestResult } from "@/lib/server/auth-service";
import { appDeps } from "@/lib/server/deps";
import { deleteMessage, markRead, messageIdSchema, setStatus, statusSchema } from "@/lib/server/messages-repo";
import { hitRateLimit, RATE_LIMITS } from "@/lib/server/rate-limit";
import { getRequestInfo } from "@/lib/server/request";
import { clearSessionCookie, readSessionToken, requireAdmin, setSessionCookie } from "@/lib/server/session";

/* Every action here is a public POST endpoint: each one validates its input, and every
   inbox action checks the admin session itself (the page being protected is not enough). */

// ---------------------------------------------------------------- sign in / out

export async function requestLogin(_prev: LoginRequestResult | null, formData: FormData): Promise<LoginRequestResult> {
  try {
    const info = await getRequestInfo();
    return await requestLoginLink({ email: formData.get("email"), ipHash: info.ipHash }, appDeps());
  } catch (error) {
    console.error("[auth] sign-in request failed", error);
    return { ok: false, error: "server" };
  }
}

export type VerifyResult = { ok: false; error: "invalid" | "rate_limited" | "server" } | null;

export async function verifyLogin(_prev: VerifyResult, formData: FormData): Promise<VerifyResult> {
  let signedIn = false;
  try {
    const { db } = appDeps();
    const info = await getRequestInfo();
    if (info.ipHash) {
      const rl = await hitRateLimit(db, `verify:${info.ipHash}`, RATE_LIMITS.loginVerify);
      if (!rl.allowed) return { ok: false, error: "rate_limited" };
    }
    if (!(await consumeLoginToken(db, formData.get("token")))) return { ok: false, error: "invalid" };
    const session = await createSession(db, info.userAgent);
    await setSessionCookie(session.token, session.expiresAt);
    signedIn = true;
  } catch (error) {
    console.error("[auth] sign-in verification failed", error);
    return { ok: false, error: "server" };
  }
  // outside the try: redirect() works by throwing, and must not be caught above
  if (signedIn) redirect("/admin");
  return null;
}

export async function logout(): Promise<void> {
  const token = await readSessionToken();
  if (token) await deleteSession(appDeps().db, token);
  await clearSessionCookie();
  redirect("/admin/login");
}

// ---------------------------------------------------------------- inbox

export async function markMessageRead(id: unknown): Promise<void> {
  await requireAdmin();
  const parsed = messageIdSchema.safeParse(id);
  if (!parsed.success) return;
  await markRead(appDeps().db, parsed.data);
}

export async function changeStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = messageIdSchema.safeParse(formData.get("id"));
  const status = statusSchema.safeParse(formData.get("status"));
  if (!id.success || !status.success) return;
  await setStatus(appDeps().db, id.data, status.data);
  revalidatePath("/admin", "layout");
}

export async function removeMessage(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = messageIdSchema.safeParse(formData.get("id"));
  if (!id.success) return;
  await deleteMessage(appDeps().db, id.data);
  revalidatePath("/admin", "layout");
  redirect("/admin");
}
