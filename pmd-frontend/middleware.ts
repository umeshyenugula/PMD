import { NextResponse, type NextRequest } from "next/server";

const REFRESH_COOKIE_NAME = process.env.REFRESH_COOKIE_NAME ?? "pmd_refresh";

const PROTECTED_PREFIXES = ["/dashboard", "/settings", "/email-builder"];
const AUTH_PAGES = ["/login"];

/**
 * This is a fast, edge-safe redirect based purely on whether the httpOnly
 * refresh cookie exists — it is NOT a substitute for real authorization.
 * The cookie's validity is only ever checked server-side by Django; a
 * present-but-expired/blacklisted cookie still redirects here, and the
 * client-side AuthGuard + axios 401 handling catch that case and bounce
 * back to /login.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasRefreshCookie = request.cookies.has(REFRESH_COOKIE_NAME);

  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAuthPage = AUTH_PAGES.some((prefix) => pathname.startsWith(prefix));

  if (isProtected && !hasRefreshCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && hasRefreshCookie) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/settings/:path*", "/email-builder/:path*", "/login"],
};
