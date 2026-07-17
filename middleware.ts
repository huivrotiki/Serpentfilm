import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Route protection middleware.
 *
 * /admin — handled by Payload CMS built-in auth (no middleware needed)
 * /panel — custom admin panel, protected by session cookie
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /panel (custom admin) — requires session cookie
  if (pathname.startsWith("/panel")) {
    const session = request.cookies.get("admin_session");

    if (!session || session.value !== "authenticated") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/panel/:path*"],
};
