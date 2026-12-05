"use client";

import { useActionState } from "react";
import type { LoginRequestResult } from "@/lib/server/auth-service";
import { requestLogin } from "../actions";

const MESSAGES = {
  invalid: "Please enter a valid email address.",
  rate_limited: "Too many attempts. Please wait 15 minutes and try again.",
  server: "The email couldn't be sent. Please try again in a moment.",
} as const;

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginRequestResult | null, FormData>(requestLogin, null);

  if (state?.ok) {
    return (
      <p role="status" className="mt-6 rounded-xl bg-gold-soft px-4 py-3 text-sm">
        If that&apos;s the admin address, a sign-in link is on its way. It works once and expires in 15 minutes.
      </p>
    );
  }

  return (
    <form action={action} className="mt-6 space-y-3">
      <label htmlFor="email" className="block text-sm font-semibold">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        className="w-full rounded-xl border border-navy/15 bg-white px-4 py-3 outline-none focus:border-navy"
      />
      {state && !state.ok && (
        <p role="alert" className="text-sm text-[#b3261e]">
          {MESSAGES[state.error]}
        </p>
      )}
      <button type="submit" disabled={pending} className="h-12 w-full rounded-xl bg-navy font-bold text-vanilla disabled:opacity-60">
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
