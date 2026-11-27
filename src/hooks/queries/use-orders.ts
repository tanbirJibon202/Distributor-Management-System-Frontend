"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { QueryValue } from "@/lib/api/client";
import { qk } from "@/lib/api/query-keys";
import { orderApi, paymentApi } from "@/lib/api/services";
import type { Order, OrderDetail, OrderStatus } from "@/types/api";

type Filters = Record<string, QueryValue>;
type ListCache = { data: Order[]; meta: { page: number; limit: number; total: number; totalPage: number } };

export const useOrders = (filters: Filters, { enabled = true }: { enabled?: boolean } = {}) =>
  useQuery({
    queryKey: qk.orders.list(filters),
    queryFn: () => orderApi.list(filters),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useOrder = (id: string) =>
  useQuery({ queryKey: qk.orders.detail(id), queryFn: () => orderApi.get(id) });

/** Total for one status, read from `meta.total` of a one-row page. */
export const useOrderCount = (status?: OrderStatus) =>
  useQuery({
    queryKey: qk.orders.count(status),
    queryFn: async () => (await orderApi.list({ status, limit: 1 })).meta.total,
  });

export const useCreateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: orderApi.create,
    onSuccess: (order) => {
      toast.success(`Order ${order.invoiceNo} placed`, { description: "Stock and credit are reserved until a manager approves it." });
      qc.invalidateQueries({ queryKey: qk.orders.all });
      qc.invalidateQueries({ queryKey: qk.inventory.all });
      qc.invalidateQueries({ queryKey: qk.retailers.all });
    },
  });
};

/**
 * Optimistic status change: every cached list and the detail view show the
 * new status immediately, and roll back if the backend rejects the transition
 * (say, another manager already cancelled the order).
 */
export const useUpdateOrderStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) => orderApi.updateStatus(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: qk.orders.all });
      const lists = qc.getQueriesData<ListCache>({ queryKey: ["orders", "list"] });
      const detail = qc.getQueryData<OrderDetail>(qk.orders.detail(id));

      for (const [key, value] of lists) {
        if (!value) continue;
        qc.setQueryData<ListCache>(key, {
          ...value,
          data: value.data.map((o) => (o.id === id ? { ...o, status } : o)),
        });
      }
      if (detail) qc.setQueryData<OrderDetail>(qk.orders.detail(id), { ...detail, status });
      return { lists, detail };
    },
    onError: (_err, { id }, ctx) => {
      for (const [key, value] of ctx?.lists ?? []) qc.setQueryData(key, value);
      if (ctx?.detail) qc.setQueryData(qk.orders.detail(id), ctx.detail);
    },
    onSuccess: (order) => toast.success(`${order.invoiceNo} is now ${order.status.toLowerCase()}`),
    onSettled: (_data, _err, { status }) => {
      qc.invalidateQueries({ queryKey: qk.orders.all });
      // Cancelling returns stock and credit, so those views are stale too.
      if (status === "CANCELLED") {
        qc.invalidateQueries({ queryKey: qk.inventory.all });
        qc.invalidateQueries({ queryKey: qk.retailers.all });
      }
    },
  });
};

export const useEmailInvoice = () =>
  useMutation({
    mutationFn: orderApi.emailInvoice,
    onSuccess: (res) => toast.success(res.message),
  });

export const useDownloadInvoice = () =>
  useMutation({
    mutationFn: async ({ id, invoiceNo }: { id: string; invoiceNo: string }) => {
      const blob = await orderApi.invoice(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${invoiceNo}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
  });

/** Starts a bKash checkout and leaves the app for the gateway's page. */
export const useInitiatePayment = () =>
  useMutation({
    mutationFn: paymentApi.initiate,
    onSuccess: (result) => {
      toast.loading("Redirecting to bKash…");
      window.location.assign(result.bkashURL);
    },
  });

/**
 * Asks the backend to settle a payment that never came back from bKash (the
 * payer closed the tab, say). Any non-success status makes the backend query
 * bKash for the real outcome: a completed payment is credited, a cancelled or
 * expired one is released so a new checkout can start.
 */
export const useReconcilePayment = (orderId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (gatewayPaymentId: string) => paymentApi.callback(gatewayPaymentId, "cancel"),
    onSuccess: (res) => {
      toast.success("Checked with bKash", { description: res.message });
      qc.invalidateQueries({ queryKey: qk.orders.detail(orderId) });
      qc.invalidateQueries({ queryKey: qk.orders.all });
      qc.invalidateQueries({ queryKey: qk.retailers.all });
    },
  });
};

export const useRefundPayment = (orderId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason: string }) => paymentApi.refund(paymentId, reason),
    onSuccess: () => {
      toast.success("Payment refunded through bKash");
      qc.invalidateQueries({ queryKey: qk.orders.detail(orderId) });
      qc.invalidateQueries({ queryKey: qk.orders.all });
      qc.invalidateQueries({ queryKey: qk.retailers.all });
    },
  });
};
