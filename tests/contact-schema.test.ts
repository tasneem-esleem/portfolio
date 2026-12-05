import { describe, expect, it } from "vitest";
import { parseContact } from "@/lib/contact";

const valid = { name: "Sara Ahmad", email: "sara@example.com", message: "Hello, I'd like to talk about a project.", locale: "en" };

describe("parseContact", () => {
  it("accepts a valid message and cleans it up", () => {
    const r = parseContact({ ...valid, name: "  Sara Ahmad  ", email: "  Sara@Example.COM ", message: `  ${valid.message}\n` });
    expect(r).toEqual({ ok: true, data: { ...valid } });
  });

  it("accepts Arabic text", () => {
    const r = parseContact({ ...valid, name: "تسنيم", message: "مرحبًا، أريد التحدث عن مشروع جديد.", locale: "ar" });
    expect(r.ok).toBe(true);
  });

  it.each([
    ["name too short", { name: "A" }, ["name"]],
    ["name only spaces", { name: "     " }, ["name"]],
    ["name too long", { name: "x".repeat(101) }, ["name"]],
    ["email malformed", { email: "not-an-email" }, ["email"]],
    ["email too long", { email: `${"a".repeat(250)}@x.co` }, ["email"]],
    ["message too short", { message: "hi" }, ["message"]],
    ["message too long", { message: "x".repeat(5001) }, ["message"]],
  ])("rejects: %s", (_label, patch, fields) => {
    expect(parseContact({ ...valid, ...patch })).toEqual({ ok: false, fields });
  });

  it("reports every invalid field at once", () => {
    const r = parseContact({ name: "", email: "", message: "", locale: "en" });
    expect(r.ok).toBe(false);
    expect(!r.ok && [...r.fields].sort()).toEqual(["email", "message", "name"]);
  });

  it("treats missing or non-string values as invalid, not as a crash", () => {
    const r = parseContact({ name: 42, email: null, message: undefined, locale: "en" });
    expect(r.ok).toBe(false);
  });

  it("falls back to English for an unexpected locale (it's set by the page, not typed)", () => {
    const r = parseContact({ ...valid, locale: "fr" });
    expect(r.ok && r.data.locale).toBe("en");
  });
});
