import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";

/**
 * Runs only for /admin (see matcher), so the public site is untouched.
 * This is the *optimistic* check from the Next.js auth guide: no cookie → straight to sign-in,
 * without a database call. The real check (cookie matches a live session in the database)
 * happens in requireAdmin(), in every admin page and action.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === "/admin/login" || pathname.startsWith("/admin/login/");

  if (!isLoginPage && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const response = NextResponse.next();
  // keep the admin out of search engines and out of shared caches
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
