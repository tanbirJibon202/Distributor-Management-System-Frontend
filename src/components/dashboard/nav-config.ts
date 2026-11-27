import {
  Boxes,
  Building2,
  ClipboardList,
  FilePlus2,
  LayoutDashboard,
  Package,
  ScrollText,
  Store,
  UserCircle,
  UserPlus,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Role } from "@/types/api";

export type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };
export type NavSection = { title: string; items: NavItem[] };

/**
 * Each role gets its own navigation — not a shared menu with items greyed
 * out. A Field SR never sees "Users" or "Audit log"; the routes behind them
 * are also blocked in proxy.ts and by the API.
 */
export const NAV: Record<Role, NavSection[]> = {
  SUPER_ADMIN: [
    {
      title: "Overview",
      items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true }],
    },
    {
      title: "Operations",
      items: [
        { href: "/orders", label: "Orders", icon: ClipboardList },
        { href: "/inventory", label: "Inventory", icon: Boxes },
        { href: "/retailers", label: "Retailers", icon: Store },
        { href: "/products", label: "Products", icon: Package },
      ],
    },
    {
      title: "Administration",
      items: [
        { href: "/admin/users", label: "Users & roles", icon: Users },
        { href: "/admin/branches", label: "Branches", icon: Building2 },
        { href: "/staff/register", label: "Register staff", icon: UserPlus },
        { href: "/admin/audit-logs", label: "Audit log", icon: ScrollText },
      ],
    },
    { title: "Account", items: [{ href: "/profile", label: "Profile", icon: UserCircle }] },
  ],
  BRANCH_MANAGER: [
    {
      title: "Overview",
      items: [{ href: "/manager", label: "Branch dashboard", icon: LayoutDashboard, exact: true }],
    },
    {
      title: "Branch",
      items: [
        { href: "/orders", label: "Orders & approvals", icon: ClipboardList },
        { href: "/inventory", label: "Stock", icon: Boxes },
        { href: "/retailers", label: "Retailers", icon: Store },
        { href: "/products", label: "Catalogue", icon: Package },
        { href: "/staff/register", label: "Register SR", icon: UserPlus },
      ],
    },
    { title: "Account", items: [{ href: "/profile", label: "Profile", icon: UserCircle }] },
  ],
  FIELD_SR: [
    {
      title: "Overview",
      items: [{ href: "/sr", label: "My dashboard", icon: LayoutDashboard, exact: true }],
    },
    {
      title: "On the route",
      items: [
        { href: "/sr/new-order", label: "Take an order", icon: FilePlus2 },
        { href: "/orders", label: "My orders", icon: ClipboardList },
        { href: "/retailers", label: "Shops & credit", icon: Store },
        { href: "/inventory", label: "Branch stock", icon: Boxes },
        { href: "/products", label: "Catalogue", icon: Package },
      ],
    },
    { title: "Account", items: [{ href: "/profile", label: "Profile", icon: UserCircle }] },
  ],
};

export const isActive = (pathname: string, item: NavItem) =>
  item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
