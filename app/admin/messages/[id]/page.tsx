import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/server/db";
import { getMessage } from "@/lib/server/messages-repo";
import { requireAdmin } from "@/lib/server/session";
import { changeStatus, removeMessage } from "../../actions";
import { AdminHeader } from "../../AdminHeader";
import { ConfirmDelete } from "./ConfirmDelete";
import { MarkRead } from "./MarkRead";

export const metadata: Metadata = { title: "Message" };

const dateFmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Gaza" });

export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const m = await getMessage(getDb(), id);
  if (!m) notFound();

  const replyHref = `mailto:${m.email}?subject=${encodeURIComponent("Re: your message")}`;
  const action = (status: "NEW" | "READ" | "ARCHIVED", label: string) => (
    <form action={changeStatus}>
      <input type="hidden" name="id" value={m.id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className="rounded-xl border border-navy/15 px-4 py-2.5 text-sm font-semibold hover:bg-gold-soft">
        {label}
      </button>
    </form>
  );

  return (
    <>
      <AdminHeader />
      {m.status === "NEW" && <MarkRead id={m.id} />}
      <main className="mx-auto max-w-3xl px-5 py-8">
        <Link href={`/admin?status=${(m.status === "NEW" ? "READ" : m.status).toLowerCase()}`} className="text-sm font-semibold text-sage hover:text-navy">
          ← Back to messages
        </Link>

        <article className="mt-5 rounded-2xl bg-paper p-6 sm:p-8">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-navy/10 pb-5">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{m.name}</h1>
              <p className="mt-1 text-sage">
                <a href={`mailto:${m.email}`} className="underline underline-offset-2">
                  {m.email}
                </a>{" "}
                · {m.locale === "ar" ? "Arabic" : "English"}
              </p>
            </div>
            <time dateTime={m.createdAt.toISOString()} className="text-sm text-sage">
              {dateFmt.format(m.createdAt)}
            </time>
          </header>

          <p dir="auto" className="whitespace-pre-wrap py-6 leading-relaxed">
            {m.body}
          </p>

          {!m.notified && (
            <p className="mb-5 rounded-xl bg-gold-soft px-4 py-3 text-sm">
              The email notification for this message didn&apos;t go out. Nothing is lost: the message is saved here.
            </p>
          )}

          <div className="flex flex-wrap gap-2.5 border-t border-navy/10 pt-5">
            <a href={replyHref} className="rounded-xl bg-navy px-4 py-2.5 text-sm font-bold text-vanilla">
              Reply by email
            </a>
            {m.status !== "ARCHIVED" ? action("ARCHIVED", "Archive") : action("READ", "Move to inbox")}
            {m.status !== "NEW" && action("NEW", "Mark as new")}
            <ConfirmDelete id={m.id} action={removeMessage} />
          </div>
        </article>
      </main>
    </>
  );
}
