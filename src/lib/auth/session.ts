import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Role } from "@/types/api";
import { ACCESS_COOKIE, ROLE_HOME } from "./constants";
import { readAccessToken, type SessionPayload } from "./token";

/**
 * The Data Access Layer's single session read. It only reads a cookie — no
 * network call — so it is cheap enough to call from any Server Component that
 * sits behind a Suspense boundary.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  // Checking expiry reads the clock, which must happen per request rather
  // than inside a prefetched shell — connection() marks that boundary.
  await connection();
  // proxy.ts has already refreshed an expired token before this runs, so an
  // expired one here means the refresh failed — treat it as signed out.
  return readAccessToken(jar.get(ACCESS_COOKIE)?.value);
}

/** Server-side guard for pages; proxy.ts is the first line, this is the second. */
export async function requireSession(roles?: Role[]): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (roles && !roles.includes(session.role)) redirect(ROLE_HOME[session.role]);
  return session;
}
