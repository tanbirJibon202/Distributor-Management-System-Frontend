"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SessionPayload } from "@/lib/auth/token";
import type { Role } from "@/types/api";

const SessionContext = createContext<SessionPayload | null>(null);

/**
 * Carries the session the server read from the cookie down to Client
 * Components, so role-based UI renders correctly on the first paint instead
 * of flashing while a client-side request resolves.
 */
export function SessionProvider({ session, children }: { session: SessionPayload; children: ReactNode }) {
  return <SessionContext value={session}>{children}</SessionContext>;
}

export function useSession(): SessionPayload {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside the dashboard SessionProvider");
  return session;
}

/** Role-based rendering helper: `const can = useRole(); can("SUPER_ADMIN", "BRANCH_MANAGER")`. */
export function useRole() {
  const { role } = useSession();
  return (...roles: Role[]) => roles.includes(role);
}

/** Declarative form of useRole for JSX. */
export function RoleGate({ roles, children, fallback = null }: { roles: Role[]; children: ReactNode; fallback?: ReactNode }) {
  const { role } = useSession();
  return roles.includes(role) ? children : fallback;
}
