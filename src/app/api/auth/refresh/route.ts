import { NextResponse, type NextRequest } from "next/server";
import {
  clearSessionCookies,
  exchangeRefreshToken,
  writeAccessCookie,
} from "@/lib/auth/cookies";
import { REFRESH_COOKIE } from "@/lib/auth/constants";

/**
 * Called by the API client when a request comes back 401. The refresh token
 * lives in an httpOnly cookie, so only this handler can read it and trade it
 * for a fresh access token.
 */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) {
    return NextResponse.json({ success: false, message: "Cross-origin request refused" }, { status: 403 });
  }

  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;
  const accessToken = refreshToken ? await exchangeRefreshToken(refreshToken) : null;

  if (!accessToken) {
    const res = NextResponse.json({ success: false, message: "Session expired" }, { status: 401 });
    clearSessionCookies(res.cookies);
    return res;
  }

  const res = NextResponse.json({ success: true, message: "Session refreshed", data: null });
  await writeAccessCookie(res.cookies, accessToken);
  return res;
}
