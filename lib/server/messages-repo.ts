import "server-only";
import { z } from "zod";
import type { Db } from "./db";

/**
 * Queries for the admin inbox. They return plain DTOs (only what the UI shows: no IP hash,
 * no user agent). Callers must check the admin session first (see session.ts → requireAdmin).
 */

export const MESSAGE_STATUSES = ["NEW", "READ", "ARCHIVED"] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export const statusSchema = z.enum(MESSAGE_STATUSES);
export const messageIdSchema = z.uuid();

export interface MessageSummary {
  id: string;
  name: string;
  email: string;
  preview: string;
  status: MessageStatus;
  locale: "en" | "ar";
  createdAt: Date;
}

export interface MessageDetail extends Omit<MessageSummary, "preview"> {
  body: string;
  notified: boolean;
  readAt: Date | null;
}

export const PAGE_SIZE = 20;

export async function listMessages(
  db: Db,
  opts: { status: MessageStatus; page: number },
): Promise<{ items: MessageSummary[]; total: number; counts: Record<MessageStatus, number> }> {
  const page = Math.max(1, Math.floor(opts.page) || 1);
  const [rows, grouped] = await Promise.all([
    db.contactMessage.findMany({
      where: { status: opts.status },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, name: true, email: true, body: true, status: true, locale: true, createdAt: true },
    }),
    db.contactMessage.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const counts: Record<MessageStatus, number> = { NEW: 0, READ: 0, ARCHIVED: 0 };
  for (const g of grouped) counts[g.status] = g._count._all;
  return {
    items: rows.map(({ body, ...r }) => ({ ...r, preview: body.length > 140 ? `${body.slice(0, 140)}…` : body })),
    total: counts[opts.status],
    counts,
  };
}

export async function getMessage(db: Db, id: string): Promise<MessageDetail | null> {
  if (!messageIdSchema.safeParse(id).success) return null;
  const row = await db.contactMessage.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, body: true, status: true, locale: true, createdAt: true, readAt: true, notifiedAt: true },
  });
  if (!row) return null;
  const { notifiedAt, ...rest } = row;
  return { ...rest, notified: notifiedAt !== null };
}

/** Opening a new message marks it read (no-op for read or archived ones). */
export async function markRead(db: Db, id: string): Promise<void> {
  await db.contactMessage.updateMany({ where: { id, status: "NEW" }, data: { status: "READ", readAt: new Date() } });
}

export async function setStatus(db: Db, id: string, status: MessageStatus): Promise<boolean> {
  const { count } = await db.contactMessage.updateMany({
    where: { id },
    data: status === "NEW" ? { status, readAt: null } : { status },
  });
  return count === 1;
}

export async function deleteMessage(db: Db, id: string): Promise<boolean> {
  const { count } = await db.contactMessage.deleteMany({ where: { id } });
  return count === 1;
}
