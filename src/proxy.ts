// src/proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(req: NextRequest) {
  try {
    const { nextUrl } = req;

    const isSecure =
      nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https" ||
      process.env.NODE_ENV === "production";

    const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;

    let token = null;
    try {
      token = await getToken({
        req,
        secret,
        secureCookie: isSecure,
      });

      if (!token) {
        token = await getToken({
          req,
          secret,
          secureCookie: !isSecure,
        });
      }
    } catch (tokenErr) {
      console.error("[proxy.ts] getToken error:", tokenErr);
    }

    const isLoggedIn = !!token;
    const role = token?.role as string | undefined;

    const isAuthRoute = nextUrl.pathname === "/client/auth";
    const isAdminRoute = nextUrl.pathname.startsWith("/admin");
    const isTalentRoute = nextUrl.pathname.startsWith("/talent");
    const isClientRoute =
      nextUrl.pathname.startsWith("/client/dashboard") ||
      nextUrl.pathname.startsWith("/client/settings");

    // 2. If a logged-in user visits the auth page, redirect them to their respective portal or roster
    if (isAuthRoute) {
      if (isLoggedIn) {
        if (role && ["FINANCE_ADMIN", "COMMS_ADMIN", "CEO", "ADMIN"].includes(role)) {
          return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
        }
        if (role === "TALENT") {
          return NextResponse.redirect(new URL("/talent/dashboard", nextUrl));
        }
        const callbackUrl = nextUrl.searchParams.get("callbackUrl");
        if (callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("/client/auth")) {
          return NextResponse.redirect(new URL(callbackUrl, nextUrl));
        }
        return NextResponse.redirect(new URL("/roster", nextUrl));
      }
      return NextResponse.next();
    }

    // 3. If user is NOT logged in, redirect them to client auth with callbackUrl
    if (!isLoggedIn) {
      if (isAdminRoute || isTalentRoute || isClientRoute) {
        const authUrl = new URL("/client/auth", nextUrl);
        authUrl.searchParams.set("callbackUrl", nextUrl.pathname);
        return NextResponse.redirect(authUrl);
      }
      return NextResponse.next();
    }

    // 4. Role-based portal protection
    if (isLoggedIn) {
      if (
        isAdminRoute &&
        (!role || !["FINANCE_ADMIN", "COMMS_ADMIN", "CEO", "ADMIN"].includes(role))
      ) {
        return NextResponse.redirect(new URL("/roster", nextUrl));
      }
      if (isTalentRoute && role !== "TALENT") {
        return NextResponse.redirect(new URL("/roster", nextUrl));
      }
      if (isClientRoute) {
        if (role && ["FINANCE_ADMIN", "COMMS_ADMIN", "CEO", "ADMIN"].includes(role)) {
          return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
        }
        if (role === "TALENT") {
          return NextResponse.redirect(new URL("/talent/dashboard", nextUrl));
        }
      }
    }

    return NextResponse.next();
  } catch (err) {
    console.error("[proxy.ts] Global proxy error:", err);
    return NextResponse.next();
  }
}

export default proxy;

export const config = {
  matcher: [
    "/admin/:path*",
    "/talent/:path*",
    "/client/dashboard/:path*",
    "/client/settings/:path*",
    "/client/auth",
  ],
};

