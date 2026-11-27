/**
 * Public runtime configuration. Everything here is inlined into the client
 * bundle at build time, so nothing secret belongs in this file.
 */
const stripTrailingSlash = (value: string) => value.replace(/\/+$/, "");

export const API_URL = stripTrailingSlash(
  process.env.NEXT_PUBLIC_API_URL ??
    "https://distributor-management-system-seven.vercel.app/api/v1",
);

export const APP_URL = stripTrailingSlash(
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
);

export const APP_NAME = "DMS";
export const APP_FULL_NAME = "DMS — Distributor Management System";

export type DemoAccount = {
  role: "SUPER_ADMIN" | "BRANCH_MANAGER" | "FIELD_SR";
  email: string;
  password: string;
};

/**
 * One-click demo accounts. These are evaluation accounts created for the
 * assignment, not real staff; they are public by design so an evaluator can
 * switch roles without typing. Override them per deployment with env vars.
 */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "SUPER_ADMIN",
    email: process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL ?? "tanbirahamed202@gmail.com",
    password: process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD ?? "DmsSuperAdmin@2026",
  },
  {
    role: "BRANCH_MANAGER",
    email: process.env.NEXT_PUBLIC_DEMO_MANAGER_EMAIL ?? "manager.dhaka@dms.com",
    password: process.env.NEXT_PUBLIC_DEMO_MANAGER_PASSWORD ?? "Manager123!",
  },
  {
    role: "FIELD_SR",
    email: process.env.NEXT_PUBLIC_DEMO_SR_EMAIL ?? "sr1@dms.com",
    password: process.env.NEXT_PUBLIC_DEMO_SR_PASSWORD ?? "FieldSr123!",
  },
];

/** Where the public contact form addresses enquiries. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? DEMO_ACCOUNTS[0].email;
