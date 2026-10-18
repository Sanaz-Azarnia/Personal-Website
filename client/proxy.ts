import { auth } from "@/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";



const AUTH_ROUTES = ["/login", "/register", "/verify-email"];
const USER_ROUTES = ["/user", "/chat", "/collaboration-request", "/contracts"];
const ADMIN_ROUTES = ["/admin"];


const SESSION_COOKIE_PREFIXES = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
  "next-auth.session-token",
  "__Secure-next-auth.session-token",
];

function clearSessionCookies(req: NextRequest, res: NextResponse) {
  for (const { name } of req.cookies.getAll()) {
    if (SESSION_COOKIE_PREFIXES.some((p) => name.startsWith(p))) {
      res.cookies.set({
        name,
        value: "",
        path: "/",
        maxAge: 0,
        secure: name.startsWith("__Secure-"),
      });
    }
  }
  return res;
}

function matchRoute(pathname: string, routes: string[]) {
  return routes.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

export default auth((req) => {
  const { nextUrl, url } = req;
  const pathname = nextUrl.pathname;
  const session = req.auth;

   
  if (session?.error) {
    const res = matchRoute(pathname, AUTH_ROUTES)
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/login", url));
  
    return clearSessionCookies(req, res);
  }

  const isValidSession = !!session?.user && !session?.error;
  const role = session?.user?.role;

  if (matchRoute(pathname, AUTH_ROUTES)) {
    if (isValidSession) {
      const dest = role === "Admin" ? "/admin/dashboard" : "/user/dashboard";
      if (pathname === dest) return NextResponse.next();
      return NextResponse.redirect(new URL(dest, url));
    }
    return NextResponse.next();
  }

  if (matchRoute(pathname, ADMIN_ROUTES)) {
    if (!isValidSession) {
      const login = new URL("/login", url);
      login.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(login);
    }
    if (role !== "Admin") return NextResponse.redirect(new URL("/user/dashboard", url));
    return NextResponse.next();
  }

  if (matchRoute(pathname, USER_ROUTES)) {
    if (!isValidSession) {
      const login = new URL("/login", url);
      login.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(login);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};