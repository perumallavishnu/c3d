import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

const PROTECTED = ["/account", "/wishlist", "/checkout", "/admin", "/onboarding", "/custom/new"];

// First gate only: it bounces signed-out visitors. Every page and action re-checks the user
// (and the admin role) against the database on the server, so this is never the only check.
export default auth((req) => {
  const { pathname } = req.nextUrl;
  if (PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/")) && !req.auth) {
    const url = new URL("/login", req.nextUrl.origin);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
});

export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon|icon|images|.*\.(?:png|jpg|svg|webp|ico)$).*)"] };
