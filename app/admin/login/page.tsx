import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm rounded-[1.5rem] bg-paper p-7 shadow-[0_30px_60px_-30px_rgb(10_26_49/0.35)]">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-ochre">Portfolio inbox</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm text-sage">Enter your email and we&apos;ll send you a one-time sign-in link.</p>
        <LoginForm />
      </div>
    </main>
  );
}
