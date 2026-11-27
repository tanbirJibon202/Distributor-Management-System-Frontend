"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Undo2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useRefundPayment } from "@/hooks/queries/use-orders";
import { formatMoney } from "@/lib/format";
import { refundSchema, type RefundValues } from "@/lib/validations";
import type { Payment } from "@/types/api";

export function RefundDialog({ payment, orderId }: { payment: Payment; orderId: string }) {
  const [open, setOpen] = useState(false);
  const refund = useRefundPayment(orderId);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RefundValues>({
    resolver: zodResolver(refundSchema),
    defaultValues: { reason: "" },
  });

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="xs"><Undo2 /> Refund</Button>
      </DialogTrigger>
      <DialogContent>
        <form
          onSubmit={handleSubmit((v) =>
            refund.mutate({ paymentId: payment.id, reason: v.reason }, { onSuccess: () => setOpen(false) }),
          )}
          noValidate
          className="flex flex-col gap-5"
        >
          <DialogHeader>
            <DialogTitle>Refund {formatMoney(payment.amount)}</DialogTitle>
            <DialogDescription>
              bKash returns the money to the payer and the amount goes back onto the shop&apos;s due balance. The reason is
              written to the audit log.
            </DialogDescription>
          </DialogHeader>
          <FormField id="reason" label="Reason for refund" error={errors.reason}>
            <Textarea rows={3} placeholder="e.g. Damaged cartons returned on delivery" {...fieldA11y("reason", errors.reason)} {...register("reason")} />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Keep payment</Button>
            <Button type="submit" variant="destructive" disabled={refund.isPending}>
              {refund.isPending && <Loader2 className="animate-spin" />} Refund through bKash
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
