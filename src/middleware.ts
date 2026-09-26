import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// Edge-safe: verifies the Auth.js JWT session cookie without importing the DB.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isConsole = pathname === "/console" || pathname.startsWith("/console/");
  const isParent = pathname === "/parent" || pathname.startsWith("/parent/");
  if (!isConsole && !isParent) return NextResponse.next();

  // HTTPS sites get the `__Secure-` cookie prefix; getToken() must know that,
  // otherwise it looks up the wrong cookie name (and uses the wrong JWT salt).
  const secureCookie = req.nextUrl.protocol === "https:" || process.env.VERCEL === "1";
  const token = await getToken({ req, secret: process.env.AUTH_SECRET, secureCookie });
  const role = (token as { role?: string } | null)?.role;

  if (isConsole && (!token || (role !== "super" && role !== "school"))) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    loginUrl.searchParams.set("error", "unauthorized");
    return NextResponse.redirect(loginUrl);
  }
  if (isParent && (!token || (role !== "parent" && role !== "super"))) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/console", "/console/:path*", "/parent", "/parent/:path*"],
};
