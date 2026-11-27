import { decodeJwt, jwtVerify } from "jose";
import type { Role } from "@/types/api";

export type SessionPayload = {
  userId: string;
  email: string;
  role: Role;
  branchId: string | null;
  exp: number;
};

const ROLES: Role[] = ["SUPER_ADMIN", "BRANCH_MANAGER", "FIELD_SR"];

const toSession = (payload: Record<string, unknown>): SessionPayload | null => {
  const { userId, email, role, branchId, exp } = payload;
  if (
    typeof userId !== "string" ||
    typeof email !== "string" ||
    typeof exp !== "number" ||
    !ROLES.includes(role as Role)
  ) {
    return null;
  }
  return {
    userId,
    email,
    role: role as Role,
    branchId: typeof branchId === "string" ? branchId : null,
    exp,
  };
};

/**
 * Reads the backend's access token.
 *
 * When JWT_ACCESS_SECRET is configured on the frontend server the signature is
 * verified, so a hand-edited cookie cannot unlock another role's pages. Without
 * it the payload is only decoded — still safe for routing, because the backend
 * verifies the token on every API call and a forged one gets nothing but 401s.
 */
export async function readAccessToken(
  token: string | undefined,
  { allowExpired = false }: { allowExpired?: boolean } = {},
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const session = toSession(decodeJwt(token) as Record<string, unknown>);
    if (!session) return null;
    const secret = typeof window === "undefined" ? process.env.JWT_ACCESS_SECRET : undefined;
    if (secret) {
      // Verifying "as of" just before expiry checks the signature alone, which
      // is what a refresh decision needs from an already-expired token.
      await jwtVerify(
        token,
        new TextEncoder().encode(secret),
        allowExpired ? { currentDate: new Date((session.exp - 1) * 1000) } : {},
      );
    }
    if (!allowExpired && session.exp * 1000 <= Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

/** Seconds until the token expires, never negative. */
export const secondsUntil = (exp: number) => Math.max(0, Math.floor(exp - Date.now() / 1000));
