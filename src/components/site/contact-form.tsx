"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema, type ContactValues } from "@/lib/validations";

/**
 * The DMS API has no public enquiry endpoint, so rather than pretend to send
 * anything this validates the enquiry and opens it, pre-written, in the
 * visitor's own mail app addressed to the team.
 */
export function ContactForm({ to }: { to: string }) {
  const { register, handleSubmit, control, formState: { errors } } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", company: "", email: "", phone: "", branches: "2-5", message: "" },
    mode: "onTouched",
  });

  const onSubmit = (v: ContactValues) => {
    const body = [
      v.message,
      "",
      `— ${v.name}, ${v.company}`,
      `Email: ${v.email}`,
      v.phone ? `Phone: ${v.phone}` : null,
      `Branches: ${v.branches}`,
    ].filter((l) => l !== null).join("\n");
    const link = document.createElement("a");
    link.href = `mailto:${to}?subject=${encodeURIComponent(`DMS enquiry — ${v.company}`)}&body=${encodeURIComponent(body)}`;
    link.click();
    toast.success("Opening your email app", { description: "Your message is ready to send." });
  };

  return (
    <Card className="p-5 sm:p-7">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <FormField id="c-name" label="Your name" error={errors.name}>
            <Input autoComplete="name" {...fieldA11y("c-name", errors.name)} {...register("name")} />
          </FormField>
          <FormField id="c-company" label="Distributor / company" error={errors.company}>
            <Input autoComplete="organization" {...fieldA11y("c-company", errors.company)} {...register("company")} />
          </FormField>
          <FormField id="c-email" label="Email" error={errors.email}>
            <Input type="email" autoComplete="email" {...fieldA11y("c-email", errors.email)} {...register("email")} />
          </FormField>
          <FormField id="c-phone" label="Mobile" error={errors.phone} optional>
            <Input type="tel" autoComplete="tel" placeholder="01712345678" {...fieldA11y("c-phone", errors.phone)} {...register("phone")} />
          </FormField>
          <FormField id="c-branches" label="How many branches?" error={errors.branches} className="sm:col-span-2">
            <Controller control={control} name="branches" render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="c-branches" className="w-full sm:w-60"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">One branch</SelectItem>
                  <SelectItem value="2-5">2 to 5 branches</SelectItem>
                  <SelectItem value="6-20">6 to 20 branches</SelectItem>
                  <SelectItem value="20+">More than 20</SelectItem>
                </SelectContent>
              </Select>
            )} />
          </FormField>
          <FormField id="c-message" label="What would you like to know?" error={errors.message} className="sm:col-span-2" description="How many SRs you run and how you track credit today helps us prepare.">
            <Textarea rows={5} {...fieldA11y("c-message", errors.message)} {...register("message")} />
          </FormField>
          <div className="sm:col-span-2"><Button type="submit" size="lg" className="h-10"><Send /> Write the email</Button></div>
        </FieldGroup>
      </form>
    </Card>
  );
}
