import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { isPrelaunch, PREVIEW_COOKIE } from "@/lib/launch";

const { auth } = NextAuth(authConfig);

const PROTECTED = ["/account", "/wishlist", "/checkout", "/admin", "/onboarding", "/custom/new", "/invoice"];

// Paths that stay open while the waitlist is up: the waitlist itself, sign-in (so the team can
// reach admin), admin, and the legal pages linked from emails.
const OPEN_BEFORE_LAUNCH = ["/waitlist", "/login", "/admin", "/legal", "/onboarding"];

// First gate only: it bounces signed-out visitors. Every page and action re-checks the user
// (and the admin role) against the database on the server, so this is never the only check.
export default auth((req) => {
  const { pathname, searchParams } = req.nextUrl;

  if (isPrelaunch()) {
    const key = process.env.PREVIEW_KEY;
    // /waitlist?preview=<PREVIEW_KEY> unlocks the real shop on this browser for 7 days.
    if (key && searchParams.get("preview") === key) {
      const res = NextResponse.redirect(new URL("/", req.nextUrl.origin));
      res.cookies.set(PREVIEW_COOKIE, key, { httpOnly: true, sameSite: "lax", secure: req.nextUrl.protocol === "https:", maxAge: 60 * 60 * 24 * 7, path: "/" });
      return res;
    }
    const previewing = Boolean(key) && req.cookies.get(PREVIEW_COOKIE)?.value === key;
    if (!previewing && !OPEN_BEFORE_LAUNCH.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
      return NextResponse.redirect(new URL("/waitlist", req.nextUrl.origin));
    }
  }
  if (PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/")) && !req.auth) {
    const url = new URL("/login", req.nextUrl.origin);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
});

export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon|icon|images|.*\.(?:png|jpg|svg|webp|ico)$).*)"] };
