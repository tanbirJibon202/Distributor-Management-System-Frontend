import type { OrderStatus, PaymentStatus, Role } from "@/types/api";

/** Mirror of the backend's ORDER_STATUS_TRANSITIONS — anything not listed is rejected there too. */
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["APPROVED", "CANCELLED"],
  APPROVED: ["DISPATCHED", "CANCELLED"],
  DISPATCHED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export const ORDER_FLOW: OrderStatus[] = ["PENDING", "APPROVED", "DISPATCHED", "DELIVERED"];

export const ORDER_STATUSES: OrderStatus[] = ["PENDING", "APPROVED", "DISPATCHED", "DELIVERED", "CANCELLED"];

export const TRANSITION_LABEL: Record<OrderStatus, string> = {
  PENDING: "Move to pending",
  APPROVED: "Approve order",
  DISPATCHED: "Mark dispatched",
  DELIVERED: "Mark delivered",
  CANCELLED: "Cancel order",
};

export const canChangeStatus = (role: Role) => role === "SUPER_ADMIN" || role === "BRANCH_MANAGER";

/** Whether a bKash checkout can be started: something is owed and nothing is in flight. */
export const canPay = (o: {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  payableAmount: string | number;
  paidAmount: string | number;
}) => o.status !== "CANCELLED" && Number(o.payableAmount) - Number(o.paidAmount) > 0;
