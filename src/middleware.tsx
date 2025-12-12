import { NextRequest, NextResponse } from "next/server";

export const config = {
  matcher: [
    "/login",
    "/dashboard",
    "/dashboard/(.*)",
    // "/((?!v1/admin/user/login|dist|api|_next|static|favicon|robots.txt).*)",
    // "/(.*)",
    // "/((?!api|_next/static|_next/image|favicon.ico|robots.txt).*)",
  ],
};

export default async function middleware(req: NextRequest) {
  const excludedRoutes = ["/login", "/forgot-password", "/reset-password"];
  const shouldExclude = excludedRoutes.some((route) => {
    // req.nextUrl.pathname.startsWith(route)
    return req.nextUrl.pathname === route;
  });

  const from =
    req.nextUrl.pathname !== "/"
      ? `?from=${req.nextUrl.pathname}${
          req.nextUrl.search ? req.nextUrl.search : ""
        }`
      : "";

  if (isStaticAsset(req)) {
    return NextResponse.next();
  }

  const cookies = req.cookies;
  const token = cookies.get("accessToken")?.value;

  // Check if the request is already for the login page
  const isProtectedPage = excludedRoutes.indexOf(req.nextUrl.pathname) === -1;

  if (!token && !shouldExclude && req.nextUrl.pathname.startsWith("/api")) {
    const redirectUrl = new URL("/login", req.nextUrl.origin).toString();
    return NextResponse.redirect(redirectUrl);
  }

  if (!token && isProtectedPage) {
    const redirectUrl = new URL("/login" + from, req.nextUrl.origin).toString();
    const res = NextResponse.redirect(redirectUrl);
    res.cookies.set("accessToken", "", { expires: new Date(0) }); // clear the cookie
    return res;
  }

  // if (token && !isProtectedPage) {
  //   const redirectUrl = new URL("/dashboard", req.nextUrl.origin).toString();
  //   return NextResponse.redirect(redirectUrl);
  // }

  // if everything is good, user is authenticated
  return NextResponse.next();
}

function isStaticAsset(req: NextRequest) {
  const extensions = [".js", ".css", ".png", ".jpg", ".jpeg", ".gif", ".svg"];
  const requestPath = req.nextUrl.pathname.toLowerCase();
  return extensions.some((extension) => requestPath.endsWith(extension));
}
