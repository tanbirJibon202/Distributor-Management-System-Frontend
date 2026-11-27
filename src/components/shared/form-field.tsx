import type { FieldError as RhfFieldError } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

/**
 * Label + control + description + error, wired for accessibility: the error
 * is announced (role="alert") and the control is marked aria-invalid by the
 * caller via `invalid`. Keeps every form in the app laid out identically.
 */
export function FormField({
  id,
  label,
  error,
  description,
  children,
  className,
  optional,
}: {
  id: string;
  label: React.ReactNode;
  error?: RhfFieldError | { message?: string };
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  optional?: boolean;
}) {
  return (
    <Field data-invalid={Boolean(error) || undefined} className={className}>
      <FieldLabel htmlFor={id}>
        {label}
        {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
      </FieldLabel>
      {children}
      {description && !error && <FieldDescription>{description}</FieldDescription>}
      <FieldError id={`${id}-error`} errors={error ? [error] : undefined} />
    </Field>
  );
}

/** Spread onto an input: `<Input {...fieldA11y("email", errors.email)} />`. */
export const fieldA11y = (id: string, error?: unknown) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});
