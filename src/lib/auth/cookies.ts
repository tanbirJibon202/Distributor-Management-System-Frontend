import { API_URL } from "@/lib/env";
import { ACCESS_COOKIE, REFRESH_COOKIE, REFRESH_MAX_AGE } from "./constants";
import { readAccessToken, secondsUntil } from "./token";

type CookieOptions = {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none";
  path?: string;
  maxAge?: number;
};

/** Anything with a Next-style `cookies.set` — a NextResponse or `await cookies()`. */
export type CookieWriter = { set: (name: string, value: string, options?: CookieOptions) => unknown };

const base = (): CookieOptions => ({
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

export async function writeAccessCookie(jar: CookieWriter, accessToken: string) {
  const session = await readAccessToken(accessToken);
  if (!session) return null;
  jar.set(ACCESS_COOKIE, accessToken, {
    ...base(),
    // Not httpOnly: the browser sends it to the API as a Bearer token. It is
    // short-lived (the backend issues 15-minute tokens) and can only be
    // renewed with the refresh token, which JavaScript never sees.
    httpOnly: false,
    maxAge: secondsUntil(session.exp),
  });
  return session;
}

export function writeRefreshCookie(jar: CookieWriter, refreshToken: string) {
  jar.set(REFRESH_COOKIE, refreshToken, { ...base(), httpOnly: true, maxAge: REFRESH_MAX_AGE });
}

export function clearSessionCookies(jar: CookieWriter) {
  jar.set(ACCESS_COOKIE, "", { ...base(), maxAge: 0 });
  jar.set(REFRESH_COOKIE, "", { ...base(), httpOnly: true, maxAge: 0 });
}

/**
 * Trades a refresh token for a new access token at the backend. Returns null
 * on any failure — a revoked session, an expired refresh token, or the API
 * being unreachable all mean the same thing to the caller: sign in again.
 */
export async function exchangeRefreshToken(refreshToken: string): Promise<string | null> {
  try {
    const res = await fetch(`${API_URL}/auth/refresh-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: { accessToken?: string } };
    return body.data?.accessToken ?? null;
  } catch {
    return null;
  }
}
