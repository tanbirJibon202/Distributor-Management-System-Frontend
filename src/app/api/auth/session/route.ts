import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { clearSessionCookies, writeAccessCookie, writeRefreshCookie } from "@/lib/auth/cookies";
import { ROLE_HOME } from "@/lib/auth/constants";
import { readAccessToken } from "@/lib/auth/token";

const bodySchema = z.object({
  accessToken: z.string().min(10),
  refreshToken: z.string().min(10),
});

// Same-origin only. Without this a third-party page could POST its own tokens
// here and silently sign the visitor in to an account the attacker controls.
const isSameOrigin = (req: NextRequest) => {
  const origin = req.headers.get("origin");
  return !origin || origin === req.nextUrl.origin;
};

/**
 * Stores the tokens the browser just received from POST /auth/login (or
 * /auth/verify-email) as cookies on this domain. The login call itself goes
 * from the browser straight to the API so the backend's per-IP rate limit
 * counts the real visitor rather than this server.
 */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ success: false, message: "Cross-origin request refused" }, { status: 403 });
  }
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: "Invalid session payload" }, { status: 400 });
  }

  const session = await readAccessToken(parsed.data.accessToken);
  if (!session) {
    return NextResponse.json({ success: false, message: "Access token rejected" }, { status: 400 });
  }

  const res = NextResponse.json({
    success: true,
    message: "Session started",
    data: { role: session.role, home: ROLE_HOME[session.role] },
  });
  await writeAccessCookie(res.cookies, parsed.data.accessToken);
  writeRefreshCookie(res.cookies, parsed.data.refreshToken);
  return res;
}

export async function DELETE(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ success: false, message: "Cross-origin request refused" }, { status: 403 });
  }
  const res = NextResponse.json({ success: true, message: "Signed out", data: null });
  clearSessionCookies(res.cookies);
  return res;
}
