import { cn } from "@/lib/utils";
import type { OrderStatus, PaymentStatus, Role } from "@/types/api";
import { ROLE_LABEL } from "@/lib/auth/constants";

const tone = {
  neutral: "bg-muted text-muted-foreground ring-border",
  info: "bg-info/12 text-info ring-info/25",
  primary: "bg-primary/12 text-primary ring-primary/25",
  warning: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),black_35%)] ring-warning/30 dark:text-warning",
  success: "bg-success/12 text-success ring-success/25",
  danger: "bg-destructive/10 text-destructive ring-destructive/25",
} as const;

type Tone = keyof typeof tone;

const ORDER_TONE: Record<OrderStatus, Tone> = {
  PENDING: "warning",
  APPROVED: "info",
  DISPATCHED: "primary",
  DELIVERED: "success",
  CANCELLED: "danger",
};

const PAYMENT_TONE: Record<PaymentStatus, Tone> = {
  UNPAID: "neutral",
  PARTIALLY_PAID: "warning",
  PAID: "success",
  FAILED: "danger",
  REFUNDED: "info",
};

const ROLE_TONE: Record<Role, Tone> = {
  SUPER_ADMIN: "primary",
  BRANCH_MANAGER: "info",
  FIELD_SR: "neutral",
};

const label = (v: string) => v.charAt(0) + v.slice(1).toLowerCase().replace("_", " ");

function Pill({ t, children, className }: { t: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        tone[t],
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current opacity-80" />
      {children}
    </span>
  );
}

export const OrderStatusBadge = ({ status, className }: { status: OrderStatus; className?: string }) => (
  <Pill t={ORDER_TONE[status]} className={className}>
    {label(status)}
  </Pill>
);

export const PaymentStatusBadge = ({ status, className }: { status: PaymentStatus; className?: string }) => (
  <Pill t={PAYMENT_TONE[status]} className={className}>
    {label(status)}
  </Pill>
);

export const RoleBadge = ({ role, className }: { role: Role; className?: string }) => (
  <Pill t={ROLE_TONE[role]} className={className}>
    {ROLE_LABEL[role]}
  </Pill>
);

export const StockBadge = ({ stock, threshold = 20 }: { stock: number; threshold?: number }) => (
  <Pill t={stock === 0 ? "danger" : stock <= threshold ? "warning" : "success"}>
    {stock === 0 ? "Out of stock" : stock <= threshold ? "Low stock" : "In stock"}
  </Pill>
);
