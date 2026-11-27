import { format, formatDistanceToNowStrict } from "date-fns";
import type { Money } from "@/types/api";

export const toNumber = (value: Money | null | undefined) => {
  const n = typeof value === "number" ? value : Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

const taka = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const takaCompact = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatMoney = (value: Money | null | undefined) => taka.format(toNumber(value));
export const formatMoneyCompact = (value: Money | null | undefined) => takaCompact.format(toNumber(value));

export const formatNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);

export const formatDate = (value: string | Date) => format(new Date(value), "d MMM yyyy");
export const formatDateTime = (value: string | Date) => format(new Date(value), "d MMM yyyy, h:mm a");
export const formatRelative = (value: string | Date) =>
  formatDistanceToNowStrict(new Date(value), { addSuffix: true });

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

export const titleCase = (value: string) =>
  value
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
