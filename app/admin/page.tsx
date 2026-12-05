import Link from "next/link";
import { getDb } from "@/lib/server/db";
import { listMessages, PAGE_SIZE, statusSchema, type MessageStatus } from "@/lib/server/messages-repo";
import { requireAdmin } from "@/lib/server/session";
import { AdminHeader } from "./AdminHeader";

const TABS: { status: MessageStatus; label: string }[] = [
  { status: "NEW", label: "New" },
  { status: "READ", label: "Read" },
  { status: "ARCHIVED", label: "Archived" },
];

const dateFmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Gaza" });

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = statusSchema.catch("NEW").parse(sp.status?.toUpperCase());
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { items, total, counts } = await listMessages(getDb(), { status, page });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <AdminHeader />
      <main className="mx-auto max-w-4xl px-5 py-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Messages</h1>

        <nav aria-label="Filter messages" className="mt-6 flex gap-2">
          {TABS.map((tab) => {
            const on = tab.status === status;
            return (
              <Link
                key={tab.status}
                href={`/admin?status=${tab.status.toLowerCase()}`}
                aria-current={on ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  on ? "bg-navy text-vanilla" : "bg-paper text-navy hover:bg-gold-soft"
                }`}
              >
                {tab.label}
                <span className={`rounded-full px-2 text-xs ${on ? "bg-gold text-midnight" : "bg-navy/10"}`}>{counts[tab.status]}</span>
              </Link>
            );
          })}
        </nav>

        {items.length === 0 ? (
          <p className="mt-10 rounded-2xl bg-paper px-6 py-10 text-center text-sage">No messages here.</p>
        ) : (
          <ul className="mt-6 divide-y divide-navy/10 overflow-hidden rounded-2xl bg-paper">
            {items.map((m) => (
              <li key={m.id}>
                {/* prefetch off: opening a message marks it read, so it shouldn't load in the background */}
                <Link href={`/admin/messages/${m.id}`} prefetch={false} className="block px-5 py-4 transition-colors hover:bg-gold-soft/60">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className={`text-[0.95rem] ${m.status === "NEW" ? "font-extrabold" : "font-semibold"}`}>
                      {m.status === "NEW" && <span className="me-2 inline-block size-2 rounded-full bg-gold align-middle" aria-label="New" />}
                      {m.name} <span className="font-normal text-sage">· {m.email}</span>
                    </p>
                    <time dateTime={m.createdAt.toISOString()} className="text-xs text-sage">
                      {dateFmt.format(m.createdAt)}
                    </time>
                  </div>
                  <p dir="auto" className="mt-1 line-clamp-2 text-sm text-sage">
                    {m.preview}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {pages > 1 && (
          <nav aria-label="Pages" className="mt-6 flex items-center justify-between text-sm font-semibold">
            {page > 1 ? <Link href={`/admin?status=${status.toLowerCase()}&page=${page - 1}`}>← Newer</Link> : <span />}
            <span className="text-sage">
              Page {page} of {pages}
            </span>
            {page < pages ? <Link href={`/admin?status=${status.toLowerCase()}&page=${page + 1}`}>Older →</Link> : <span />}
          </nav>
        )}
      </main>
    </>
  );
}
