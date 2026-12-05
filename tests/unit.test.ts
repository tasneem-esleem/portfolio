import { describe, expect, it, vi } from "vitest";
import { hmac, randomToken, safeEqual, sha256 } from "@/lib/server/crypto";
import { escapeHtml, resendSender } from "@/lib/server/email";
import { contactNotification, loginLink } from "@/lib/server/email-templates";
import { clientIpFrom } from "@/lib/server/ip";
import { turnstileVerifier } from "@/lib/server/turnstile";

describe("crypto", () => {
  it("makes long, unique, URL-safe tokens", () => {
    const a = randomToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/); // 32 bytes in base64url
    expect(randomToken()).not.toBe(a);
  });

  it("hashes deterministically", () => {
    expect(sha256("x")).toHaveLength(64);
    expect(sha256("x")).toBe(sha256("x"));
    expect(hmac("1.2.3.4", "secret-a")).not.toBe(hmac("1.2.3.4", "secret-b"));
  });

  it("compares safely, including different lengths", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });
});

describe("client IP", () => {
  it("prefers x-real-ip, then the first x-forwarded-for entry", () => {
    expect(clientIpFrom(new Headers({ "x-real-ip": "1.1.1.1", "x-forwarded-for": "2.2.2.2" }))).toBe("1.1.1.1");
    expect(clientIpFrom(new Headers({ "x-forwarded-for": " 3.3.3.3 , 10.0.0.1" }))).toBe("3.3.3.3");
    expect(clientIpFrom(new Headers())).toBeNull();
  });
});

describe("emails", () => {
  it("escapes HTML", () => {
    expect(escapeHtml(`<img src=x onerror="a('b')">&`)).toBe("&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;");
  });

  it("never lets visitor input become markup or break the subject line", () => {
    const n = contactNotification({
      id: "0192f0c5-0000-7000-8000-000000000000",
      name: "Eve\r\nBcc: victim@example.com",
      email: "eve@example.com",
      message: "<script>alert(1)</script>",
      locale: "en",
      siteUrl: "https://site.test",
    });
    expect(n.subject).not.toMatch(/[\r\n]/);
    expect(n.html).not.toContain("<script>");
    expect(n.html).toContain("&lt;script&gt;");
    expect(n.text).toContain("https://site.test/admin/messages/0192f0c5-0000-7000-8000-000000000000");
  });

  it("puts the sign-in link in the email", () => {
    const l = loginLink({ url: "https://site.test/admin/login/verify#tok", minutes: 15 });
    expect(l.text).toContain("https://site.test/admin/login/verify#tok");
    expect(l.html).toContain("https://site.test/admin/login/verify#tok");
  });

  it("sends through Resend with the right payload and idempotency key", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    await resendSender("re_test", "Portfolio <a@b.c>", fetchMock as unknown as typeof fetch).send({
      to: "me@x.com",
      subject: "S",
      text: "T",
      html: "<p>H</p>",
      replyTo: "v@x.com",
      idempotencyKey: "contact-1",
    });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer re_test");
    expect((init.headers as Record<string, string>)["Idempotency-Key"]).toBe("contact-1");
    expect(JSON.parse(init.body as string)).toEqual({
      from: "Portfolio <a@b.c>",
      to: ["me@x.com"],
      subject: "S",
      text: "T",
      html: "<p>H</p>",
      reply_to: "v@x.com",
    });
  });

  it("throws when Resend refuses, so the caller knows it failed", async () => {
    const fetchMock = vi.fn(async () => new Response('{"message":"invalid key"}', { status: 401 }));
    await expect(
      resendSender("re_bad", "a@b.c", fetchMock as unknown as typeof fetch).send({ to: "x@y.z", subject: "s", text: "t", html: "h" }),
    ).rejects.toThrow(/401/);
  });
});

describe("turnstile", () => {
  const reply = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

  it("passes when Cloudflare says success", async () => {
    const f = reply({ success: true });
    expect(await turnstileVerifier("secret", f as unknown as typeof fetch)("token", "1.2.3.4")).toBe(true);
    const body = (f.mock.calls[0] as unknown as [string, RequestInit])[1].body as URLSearchParams;
    expect(body.get("secret")).toBe("secret");
    expect(body.get("remoteip")).toBe("1.2.3.4");
  });

  it.each([
    ["Cloudflare says no", reply({ success: false, "error-codes": ["invalid-input-response"] })],
    ["Cloudflare errors", reply({}, 500)],
    ["the network fails", vi.fn(async () => Promise.reject(new Error("offline")))],
  ])("fails closed when %s", async (_l, f) => {
    expect(await turnstileVerifier("secret", f as unknown as typeof fetch)("token")).toBe(false);
  });

  it("rejects an empty token without calling Cloudflare", async () => {
    const f = reply({ success: true });
    expect(await turnstileVerifier("secret", f as unknown as typeof fetch)("")).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
});
