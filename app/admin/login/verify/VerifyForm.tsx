"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { verifyLogin, type VerifyResult } from "../../actions";

const MESSAGES = {
  invalid: "This link has expired or was already used.",
  rate_limited: "Too many attempts. Please wait 15 minutes and try again.",
  server: "Something went wrong. Please try again.",
} as const;

/**
 * The token arrives in the URL fragment (never sent to the server or logged). It's posted only
 * when you press the button: email scanners that open links automatically can't use it up.
 */
export function VerifyForm() {
  const [token, setToken] = useState<string | null>(null);
  const [state, action, pending] = useActionState<VerifyResult, FormData>(verifyLogin, null);

  useEffect(() => {
    const t = window.location.hash.slice(1);
    // take the token out of the address bar and the history
    if (t) window.history.replaceState(null, "", window.location.pathname);
    // If the effect runs again (React Strict Mode does that in development), the fragment is
    // already gone: keep the token read the first time instead of overwriting it.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL fragment is only possible after mount
    setToken((prev) => t || prev || "");
  }, []);

  if (token === null) return <p className="mt-4 text-sm text-sage">Checking your link…</p>;

  if (!token || (state && !state.ok && state.error === "invalid")) {
    return (
      <div className="mt-4 space-y-4">
        <p role="alert" className="text-sm text-[#b3261e]">
          {token ? MESSAGES.invalid : "This link is incomplete. Request a new one."}
        </p>
        <Link href="/admin/login" className="inline-block font-semibold underline underline-offset-4">
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="mt-4 space-y-3">
      <p className="text-sm text-sage">Press the button to finish signing in on this device.</p>
      <input type="hidden" name="token" value={token} />
      {state && !state.ok && (
        <p role="alert" className="text-sm text-[#b3261e]">
          {MESSAGES[state.error]}
        </p>
      )}
      <button type="submit" disabled={pending} className="h-12 w-full rounded-xl bg-navy font-bold text-vanilla disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
