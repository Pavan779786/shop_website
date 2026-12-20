import { NextResponse, type NextRequest } from "next/server";
import { verifyToken } from "@/lib/tokens";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get("ydf_admin")?.value;
    const adminId = token ? await verifyToken(token, "admin") : null;

    if (pathname === "/admin/login") {
      if (adminId) return NextResponse.redirect(new URL("/admin", request.url));
      return NextResponse.next();
    }
    if (!adminId) {
      const url = new URL("/admin/login", request.url);
      if (pathname !== "/admin") url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/account")) {
    const token = request.cookies.get("ydf_customer")?.value;
    const customerId = token ? await verifyToken(token, "customer") : null;
    if (!customerId) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
};
