"use client";

import { ArrowLeft, Download, Loader2, Mail, MapPin, Phone, RefreshCw, User, Wallet } from "lucide-react";
import Link from "next/link";
import { useSession } from "@/components/auth/session-provider";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDownloadInvoice, useEmailInvoice, useInitiatePayment, useOrder, useReconcilePayment } from "@/hooks/queries/use-orders";
import { formatDate, formatDateTime, formatMoney, toNumber } from "@/lib/format";
import { canChangeStatus, canPay } from "@/lib/orders";
import { BkashMark } from "@/components/orders/bkash-mark";
import { OrderTimeline } from "./order-timeline";
import { RefundDialog } from "./refund-dialog";
import { StatusActions } from "./status-actions";

export function OrderDetail({ id }: { id: string }) {
  const { role } = useSession();
  const { data: order, isLoading, error, refetch } = useOrder(id);
  const pay = useInitiatePayment();
  const download = useDownloadInvoice();
  const email = useEmailInvoice();
  const reconcile = useReconcilePayment(id);

  if (isLoading) return <OrderDetailSkeleton />;
  if (error || !order) return <Card><ErrorState error={error} onRetry={() => refetch()} title="Could not load this order" /></Card>;

  const balance = toNumber(order.payableAmount) - toNumber(order.paidAmount);
  const pendingPayment = order.payments.some((p) => p.status === "UNPAID" || p.status === "PARTIALLY_PAID");
  const overdue = balance > 0 && order.status !== "CANCELLED" && new Date(order.dueDate) < new Date();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Button asChild variant="ghost" size="sm" className="w-fit -ml-2 text-muted-foreground">
          <Link href="/orders"><ArrowLeft /> All orders</Link>
        </Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">Order</p>
            <h1 className="mt-0.5 font-mono text-2xl font-bold tracking-tight">{order.invoiceNo}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
              <span>· placed {formatDateTime(order.createdAt)}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={download.isPending} onClick={() => download.mutate({ id: order.id, invoiceNo: order.invoiceNo })}>
              {download.isPending ? <Loader2 className="animate-spin" /> : <Download />} Invoice PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={email.isPending || !order.retailer.email}
              title={order.retailer.email ? `Send to ${order.retailer.email}` : "This shop has no email on file"}
              onClick={() => email.mutate(order.id)}
            >
              {email.isPending ? <Loader2 className="animate-spin" /> : <Mail />} Email invoice
            </Button>
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="pt-1">
          <OrderTimeline status={order.status} />
          {canChangeStatus(role) && order.status !== "DELIVERED" && order.status !== "CANCELLED" && (
            <>
              <Separator className="my-5" />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">Move this order to its next stage.</p>
                <StatusActions orderId={order.id} invoiceNo={order.invoiceNo} status={order.status} variant="buttons" />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card className="gap-0 overflow-hidden pb-0">
            <CardHeader className="pb-4">
              <CardTitle>Items</CardTitle>
              <CardDescription>Prices were fixed by the server when the order was placed.</CardDescription>
            </CardHeader>
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead className="px-4">Product</TableHead>
                  <TableHead className="px-4 text-right">Qty</TableHead>
                  <TableHead className="hidden px-4 text-right sm:table-cell">Unit price</TableHead>
                  <TableHead className="px-4 text-right">Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="px-4 py-3">
                      <p className="font-medium">{item.product?.name ?? "Product"}</p>
                      <p className="font-mono text-xs text-muted-foreground">{item.product?.sku}</p>
                    </TableCell>
                    <TableCell className="px-4 text-right tabular-nums">{item.quantity} <span className="text-xs text-muted-foreground">{item.product?.unit}</span></TableCell>
                    <TableCell className="hidden px-4 text-right tabular-nums sm:table-cell">{formatMoney(item.unitPrice)}</TableCell>
                    <TableCell className="px-4 text-right font-medium tabular-nums">{formatMoney(item.subTotal)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
              <CardDescription>Every bKash attempt for this invoice, including failed and refunded ones.</CardDescription>
            </CardHeader>
            <CardContent>
              {order.payments.length === 0 ? (
                <EmptyState icon={Wallet} title="No payments yet" description="This order is on credit. Collect it through bKash when the shop is ready to pay." className="py-8" />
              ) : (
                <ul className="divide-y rounded-lg border">
                  {order.payments.map((p) => (
                    <li key={p.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium tabular-nums">{formatMoney(p.amount)}</span>
                          <PaymentStatusBadge status={p.status} />
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {p.provider} · {formatDateTime(p.createdAt)}
                          {p.transactionId && <> · TrxID <span className="font-mono">{p.transactionId}</span></>}
                        </p>
                        {p.refundReason && <p className="mt-0.5 text-xs text-muted-foreground">Refunded: {p.refundReason}</p>}
                      </div>
                      {canChangeStatus(role) && p.status === "PAID" && <RefundDialog payment={p} orderId={order.id} />}
                      {(p.status === "UNPAID" || p.status === "PARTIALLY_PAID") && p.gatewayPaymentId && (
                        <Button
                          variant="outline"
                          size="xs"
                          disabled={reconcile.isPending}
                          onClick={() => reconcile.mutate(p.gatewayPaymentId as string)}
                          title="Ask bKash whether this checkout was completed, cancelled or expired"
                        >
                          <RefreshCw className={reconcile.isPending ? "animate-spin" : ""} /> Check status with bKash
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-2.5 text-sm">
              <Row label="Items total" value={formatMoney(order.totalAmount)} />
              <Row label="Discount" value={`− ${formatMoney(order.discount)}`} />
              <Separator />
              <Row label="Payable" value={formatMoney(order.payableAmount)} strong />
              <Row label="Paid" value={formatMoney(order.paidAmount)} />
              <Row label="Balance due" value={formatMoney(balance)} strong tone={balance > 0 ? (overdue ? "danger" : "warning") : "success"} />
              <Row label="Due date" value={<span className={overdue ? "font-medium text-destructive" : ""}>{formatDate(order.dueDate)}{overdue && " · overdue"}</span>} />

              {canPay(order) && (
                <div className="mt-3 flex flex-col gap-2">
                  <Button
                    size="lg"
                    className="h-11 w-full bg-[#e2136e] text-white hover:bg-[#c8105f]"
                    disabled={pay.isPending || pendingPayment}
                    onClick={() => pay.mutate(order.id)}
                  >
                    {pay.isPending ? <Loader2 className="animate-spin" /> : <BkashMark />}
                    Pay {formatMoney(balance)} with bKash
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    {pendingPayment
                      ? "A checkout is already open for this order. Use “Check status with bKash” under Payments to settle or release it."
                      : "You'll be taken to bKash's secure checkout (sandbox). The server verifies the payment with bKash before crediting it."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Shop</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <p className="font-medium">{order.retailer.shopName}</p>
              <p className="flex items-center gap-2 text-muted-foreground"><User className="size-4" aria-hidden />{order.retailer.ownerName}</p>
              <p className="flex items-center gap-2 text-muted-foreground"><Phone className="size-4" aria-hidden /><a href={`tel:${order.retailer.phone}`} className="hover:text-foreground">{order.retailer.phone}</a></p>
              <p className="flex items-center gap-2 text-muted-foreground"><MapPin className="size-4" aria-hidden />{order.retailer.address} · {order.retailer.routeArea}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Taken by</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-1 text-sm">
              <p className="font-medium">{order.sr.name}</p>
              <p className="text-muted-foreground">{order.sr.email}</p>
              <p className="text-muted-foreground">{order.branch.name} ({order.branch.code})</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, strong, tone }: { label: string; value: React.ReactNode; strong?: boolean; tone?: "danger" | "warning" | "success" }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={[
          "tabular-nums",
          strong && "font-semibold",
          tone === "danger" && "text-destructive",
          tone === "success" && "text-success",
        ].filter(Boolean).join(" ")}
      >
        {value}
      </span>
    </div>
  );
}

export function OrderDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-label="Loading order">
      <Skeleton className="h-6 w-28" />
      <div className="flex flex-col gap-2"><Skeleton className="h-4 w-16" /><Skeleton className="h-8 w-56" /><Skeleton className="h-5 w-72" /></div>
      <Skeleton className="h-28 w-full rounded-xl" />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  );
}
