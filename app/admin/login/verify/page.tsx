import type { Metadata } from "next";
import { VerifyForm } from "./VerifyForm";

export const metadata: Metadata = { title: "Confirm sign in" };

export default function VerifyPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm rounded-[1.5rem] bg-paper p-7 shadow-[0_30px_60px_-30px_rgb(10_26_49/0.35)]">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-ochre">Portfolio inbox</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Confirm sign in</h1>
        <VerifyForm />
      </div>
    </main>
  );
}
