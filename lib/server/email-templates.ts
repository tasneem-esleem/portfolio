import "server-only";
import { escapeHtml } from "./email";

type Content = { subject: string; text: string; html: string };

const wrap = (inner: string) =>
  `<div style="font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0a1a31;line-height:1.6">${inner}</div>`;

const button = (href: string, label: string) =>
  `<a href="${escapeHtml(href)}" style="display:inline-block;background:#f5c542;color:#0a1a31;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:10px">${escapeHtml(label)}</a>`;

/** "You have a new message" — sent to the site owner. Every visitor value is escaped. */
export function contactNotification(m: {
  id: string;
  name: string;
  email: string;
  message: string;
  locale: "en" | "ar";
  siteUrl: string;
}): Content {
  // strip line breaks from the subject so visitor input can't break the header
  const subject = `New message from ${m.name.replace(/[\r\n]+/g, " ")}`;
  const link = `${m.siteUrl}/admin/messages/${m.id}`;
  const text = [
    `Name: ${m.name}`,
    `Email: ${m.email}`,
    `Language: ${m.locale === "ar" ? "Arabic" : "English"}`,
    "",
    m.message,
    "",
    `Reply to this email to answer, or open it in your inbox: ${link}`,
  ].join("\n");
  const html = wrap(`
    <p style="margin:0 0 4px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#8a6d12">New message</p>
    <h1 style="margin:0 0 16px;font-size:20px">${escapeHtml(m.name)}</h1>
    <p style="margin:0 0 16px;color:#4b5a6e">${escapeHtml(m.email)} · ${m.locale === "ar" ? "Arabic" : "English"}</p>
    <div dir="auto" style="white-space:pre-wrap;background:#f6efdf;border-radius:12px;padding:16px;margin:0 0 20px">${escapeHtml(m.message)}</div>
    <p style="margin:0 0 20px">Reply to this email to answer directly.</p>
    ${button(link, "Open in inbox")}
  `);
  return { subject, text, html };
}

/** The one-time sign-in link for /admin. */
export function loginLink(m: { url: string; minutes: number }): Content {
  const subject = "Your sign-in link";
  const text = `Sign in to your portfolio inbox:\n${m.url}\n\nThe link works once and expires in ${m.minutes} minutes. If you didn't ask for it, ignore this email.`;
  const html = wrap(`
    <h1 style="margin:0 0 12px;font-size:20px">Sign in to your inbox</h1>
    <p style="margin:0 0 20px">This link works once and expires in ${m.minutes} minutes.</p>
    ${button(m.url, "Sign in")}
    <p style="margin:20px 0 0;color:#4b5a6e;font-size:13px">If you didn't ask for it, you can ignore this email.</p>
  `);
  return { subject, text, html };
}
