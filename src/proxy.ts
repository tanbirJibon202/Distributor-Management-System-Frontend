import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  AUTH_PAGES,
  REFRESH_COOKIE,
  ROLE_HOME,
  isProtectedPath,
  rolesForPath,
} from "@/lib/auth/constants";
import { clearSessionCookies, exchangeRefreshToken, writeAccessCookie } from "@/lib/auth/cookies";
import { readAccessToken, type SessionPayload } from "@/lib/auth/token";

/**
 * Route protection, run before any page renders.
 *
 * 1. An expired access token is silently renewed from the httpOnly refresh
 *    cookie, so a user coming back after 15 minutes lands on their page rather
 *    than the login screen.
 * 2. Protected paths need a session; role-scoped paths need the right role.
 * 3. A signed-in user visiting /login is sent to their own dashboard.
 *
 * This is the optimistic layer. Pages re-check with requireSession(), and the
 * backend verifies the token and role on every API call regardless.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const protectedPath = isProtectedPath(pathname);
  const authPage = AUTH_PAGES.some((p) => pathname === p);

  let session: SessionPayload | null = await readAccessToken(request.cookies.get(ACCESS_COOKIE)?.value);
  let renewedToken: string | null = null;

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!session && refreshToken && (protectedPath || authPage)) {
    renewedToken = await exchangeRefreshToken(refreshToken);
    session = renewedToken ? await readAccessToken(renewedToken) : null;
  }

  const finish = async (response: NextResponse) => {
    if (renewedToken) await writeAccessCookie(response.cookies, renewedToken);
    else if (refreshToken && !session && protectedPath) clearSessionCookies(response.cookies);
    return response;
  };

  if (protectedPath && !session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    return finish(NextResponse.redirect(login));
  }

  if (session && authPage) {
    return finish(NextResponse.redirect(new URL(ROLE_HOME[session.role], request.url)));
  }

  if (session && protectedPath) {
    const allowed = rolesForPath(pathname);
    if (allowed && !allowed.includes(session.role)) {
      const home = new URL(ROLE_HOME[session.role], request.url);
      home.searchParams.set("denied", pathname);
      return finish(NextResponse.redirect(home));
    }
  }

  // Hand the renewed token to this same request too, so Server Components
  // rendering right now read the new cookie instead of the expired one.
  if (renewedToken) request.cookies.set(ACCESS_COOKIE, renewedToken);
  return finish(NextResponse.next({ request }));
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml)$).*)"],
};
