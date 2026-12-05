import Link from "next/link";
import { logout } from "./actions";

export function AdminHeader() {
  return (
    <header className="bg-midnight text-vanilla">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
        <Link href="/admin" className="font-extrabold tracking-tight">
          Tasneem<span className="text-gold">.</span> <span className="font-semibold text-vanilla/60">Inbox</span>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-vanilla/70 hover:text-vanilla">
            View site
          </Link>
          <form action={logout}>
            <button type="submit" className="rounded-lg border border-vanilla/20 px-3 py-1.5 font-semibold hover:bg-navy">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
