import type { Role } from "@/types/api";

/** Readable by client JS: it is sent as the Bearer token on every API call. */
export const ACCESS_COOKIE = "dms_at";
/** httpOnly: only the Next.js server ever reads it, to mint new access tokens. */
export const REFRESH_COOKIE = "dms_rt";

export const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

export const ROLE_HOME: Record<Role, string> = {
  SUPER_ADMIN: "/admin",
  BRANCH_MANAGER: "/manager",
  FIELD_SR: "/sr",
};

export const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  BRANCH_MANAGER: "Branch Manager",
  FIELD_SR: "Field SR",
};

/**
 * Route-level access rules, checked in proxy.ts before anything renders.
 * Longest matching prefix wins; a protected path with no rule is open to any
 * signed-in role. The backend enforces the same rules again on every request —
 * this layer only decides what to render and where to redirect.
 */
export const ROUTE_RULES: Array<{ prefix: string; roles: Role[] }> = [
  { prefix: "/admin", roles: ["SUPER_ADMIN"] },
  { prefix: "/manager", roles: ["BRANCH_MANAGER"] },
  { prefix: "/sr", roles: ["FIELD_SR"] },
  { prefix: "/staff", roles: ["SUPER_ADMIN", "BRANCH_MANAGER"] },
];

export const PROTECTED_PREFIXES = [
  "/admin",
  "/manager",
  "/sr",
  "/staff",
  "/orders",
  "/products",
  "/inventory",
  "/retailers",
  "/profile",
];

export const AUTH_PAGES = ["/login", "/activate", "/forgot-password", "/reset-password"];

export const rolesForPath = (pathname: string): Role[] | null => {
  const match = ROUTE_RULES.filter(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`),
  ).sort((a, b) => b.prefix.length - a.prefix.length)[0];
  return match?.roles ?? null;
};

export const isProtectedPath = (pathname: string) =>
  PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
