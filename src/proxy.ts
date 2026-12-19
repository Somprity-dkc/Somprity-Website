import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "@/lib/supabase/proxy";

// Bangla is served at the root ("/", "/about"); English under "/en".
// Internally every page lives under app/[lang], so root paths are rewritten to /bn/*.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The admin is not localized. It needs the session cookie refreshed on every
  // request, and everything but the login page needs a signed-in user.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const { response, user } = await refreshSession(request);
    const isLogin = pathname === "/admin/login";
    // The reset page is reachable signed out on purpose: it trades the code in
    // a password-reset email for a session, so demanding one first would make
    // every reset link bounce to the login page and never work.
    const isPublic = isLogin || pathname.startsWith("/admin/reset");

    if (!user && !isPublic) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (user && isLogin) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return response;
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) return;

  // Canonical Bangla URLs have no prefix.
  if (pathname === "/bn" || pathname.startsWith("/bn/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/bn${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip Next internals, API and any file with an extension (images, fonts, robots.txt...).
  // /admin is NOT skipped: it needs the auth guard above.
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
