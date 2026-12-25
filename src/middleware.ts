import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/games",
  "/play",
  "/multiplayer",
  "/assessments",
  "/skills",
  "/development-plan",
  "/history",
  "/achievements",
  "/settings",
  "/facilitator",
  "/institution",
  "/admin",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get("skillora_session")?.value;
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Decode payload safely for edge RBAC route guard (full HMAC signature check runs server-side on API/RSC)
  try {
    const encoded = sessionCookie.split(".")[0];
    if (!encoded) throw new Error("Invalid token");
    const json = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(json) as { role?: string; exp?: number };

    if (!payload.exp || payload.exp < Date.now()) {
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }

    if (pathname.startsWith("/admin") && payload.role !== "super_admin") {
      return NextResponse.redirect(new URL("/dashboard?denied=admin", request.url));
    }
    if (
      pathname.startsWith("/institution") &&
      payload.role !== "institution" &&
      payload.role !== "super_admin"
    ) {
      return NextResponse.redirect(new URL("/dashboard?denied=institution", request.url));
    }
    if (
      pathname.startsWith("/facilitator") &&
      payload.role !== "facilitator" &&
      payload.role !== "super_admin"
    ) {
      return NextResponse.redirect(new URL("/dashboard?denied=facilitator", request.url));
    }
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/games/:path*",
    "/play/:path*",
    "/multiplayer/:path*",
    "/assessments/:path*",
    "/skills/:path*",
    "/development-plan/:path*",
    "/history/:path*",
    "/achievements/:path*",
    "/settings/:path*",
    "/facilitator/:path*",
    "/institution/:path*",
    "/admin/:path*",
  ],
};
