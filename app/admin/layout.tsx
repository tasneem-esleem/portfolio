import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Inbox", template: "%s · Inbox" },
  robots: { index: false, follow: false },
};

/** The private admin area: English, left-to-right, none of the portfolio's chrome or animation. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="en" dir="ltr" className="min-h-dvh bg-vanilla font-[family-name:var(--font-jakarta)] text-navy">
      {children}
    </div>
  );
}
