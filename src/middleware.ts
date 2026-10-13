// src/middleware.ts
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(req: NextRequest) {
  const { nextUrl } = req
  
  // Allow all API routes to run without middleware interference
  if (nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // EDGE-SAFE: Read the token directly from the cookies without loading Prisma
  const token = await getToken({ 
    req, 
    secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET 
  })
  
  const isLoggedIn = !!token
  const role = token?.role as string | undefined

  // Define route categories
  const isAuthRoute = nextUrl.pathname === "/client/auth"
  const isAdminRoute = nextUrl.pathname.startsWith("/admin")
  const isTalentRoute = nextUrl.pathname.startsWith("/talent")
  const isClientDashboardRoute = nextUrl.pathname.startsWith("/client/dashboard")

  // 1. If a logged-in user tries to visit the login page, redirect them
  if (isAuthRoute) {
    if (isLoggedIn) {
      if (role && ["FINANCE_ADMIN", "COMMS_ADMIN", "CEO"].includes(role)) {
        return NextResponse.redirect(new URL("/admin/dashboard", nextUrl))
      }
      if (role === "TALENT") {
        return NextResponse.redirect(new URL("/talent/dashboard", nextUrl))
      }
      return NextResponse.redirect(new URL("/client/dashboard", nextUrl))
    }
    return NextResponse.next(); // Let non-logged-in users view the login page
  }

  // 2. If a user is NOT logged in, kick them out of protected routes
  if (!isLoggedIn) {
    if (isAdminRoute || isTalentRoute || isClientDashboardRoute) {
      return NextResponse.redirect(new URL("/client/auth", nextUrl))
    }
    return NextResponse.next();
  }

  // 3. Security: Prevent role-hopping
  if (isLoggedIn) {
    if (isAdminRoute && (!role || !["FINANCE_ADMIN", "COMMS_ADMIN", "CEO"].includes(role))) {
      return NextResponse.redirect(new URL("/client/dashboard", nextUrl))
    }
    if (isTalentRoute && role !== "TALENT") {
      return NextResponse.redirect(new URL("/client/dashboard", nextUrl))
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
}