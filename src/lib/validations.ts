import { z } from "zod";

/**
 * Form schemas. Each mirrors the matching backend Zod schema (see the
 * `*.validation.ts` files in the DMS backend) so a form never lets through a
 * value the API would reject — and the messages read the same either way.
 */

const twoDecimals = (v: number) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

const money = (label: string) =>
  z
    .number({ error: `${label} must be a number` })
    .finite()
    .min(0, `${label} cannot be negative`)
    .max(9999999999.99, `${label} is too large`)
    .refine(twoDecimals, "Use at most two decimal places");

const positiveMoney = (label: string) => money(label).refine((v) => v > 0, `${label} must be positive`);

export const emailField = z.string().trim().min(1, "Email is required").pipe(z.email("Enter a valid email address"));
const otpField = z.string().trim().regex(/^\d{6}$/, "The code is exactly 6 digits");
const newPasswordField = z.string().min(6, "Password must be at least 6 characters").max(128, "Password is too long");

/* ─── Auth ─────────────────────────────────────────────────────────────── */

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

export const activateSchema = z.object({ email: emailField, otp: otpField });

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = z
  .object({
    email: emailField,
    otp: otpField,
    newPassword: newPasswordField,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

const bdPhone = z
  .string()
  .trim()
  .regex(/^(?:\+?88)?01[3-9]\d{8}$/, "Enter a Bangladeshi mobile number, e.g. 01712345678");

export const registerStaffSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email: emailField,
    phone: z.union([bdPhone, z.literal("")]).optional(),
    branchId: z.string().uuid("Choose a branch"),
    password: newPasswordField,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

/* ─── Profile & users ──────────────────────────────────────────────────── */

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  phone: z.union([bdPhone, z.literal("")]).optional(),
});

export const roleChangeSchema = z
  .object({
    role: z.enum(["SUPER_ADMIN", "BRANCH_MANAGER", "FIELD_SR"]),
    branchId: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    if (d.role !== "SUPER_ADMIN" && !d.branchId) {
      ctx.addIssue({ code: "custom", path: ["branchId"], message: "Branch managers and SRs need a branch" });
    }
  });

/* ─── Branches ─────────────────────────────────────────────────────────── */

export const branchSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  code: z
    .string()
    .trim()
    .min(1, "Code is required")
    .max(20)
    .regex(/^[A-Z0-9-]+$/, "Use capital letters, digits and dashes, e.g. DHK-02"),
  type: z.enum(["CENTRAL", "DEPOT", "BRANCH"]),
  location: z.string().trim().min(1, "Location is required").max(120),
});

/* ─── Products ─────────────────────────────────────────────────────────── */

export const productSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(150),
    sku: z.string().trim().min(1, "SKU is required").max(50),
    description: z.string().trim().max(1000).optional(),
    category: z.string().trim().min(1, "Category is required").max(60),
    unit: z.enum(["PCS", "CTN", "KG"]),
    price: positiveMoney("Price"),
    costPrice: positiveMoney("Cost price"),
  })
  .refine((d) => d.costPrice <= d.price, {
    path: ["costPrice"],
    message: "Cost price is above the selling price — every sale would lose money",
  });

/* ─── Inventory ────────────────────────────────────────────────────────── */

export const adjustStockSchema = z.object({
  direction: z.enum(["in", "out"]),
  amount: z
    .number({ error: "Enter a quantity" })
    .int("Whole units only")
    .positive("Quantity must be at least 1")
    .max(1_000_000, "That is more than one adjustment should move"),
  reason: z.string().trim().min(1, "Reason is required").max(200),
});

/* ─── Retailers ────────────────────────────────────────────────────────── */

export const retailerSchema = z.object({
  shopName: z.string().trim().min(1, "Shop name is required").max(120),
  ownerName: z.string().trim().min(1, "Owner name is required").max(100),
  phone: bdPhone,
  email: z.union([z.email("Enter a valid email address"), z.literal("")]).optional(),
  address: z.string().trim().min(1, "Address is required").max(200),
  routeArea: z.string().trim().min(1, "Route area is required").max(60),
  creditLimit: positiveMoney("Credit limit"),
});

/* ─── Orders ───────────────────────────────────────────────────────────── */

export const orderLineSchema = z.object({
  productId: z.string().uuid(),
  name: z.string(),
  sku: z.string(),
  unit: z.string(),
  unitPrice: z.number(),
  stock: z.number(),
  quantity: z
    .number({ error: "Enter a quantity" })
    .int("Whole units only")
    .positive("Quantity must be at least 1"),
});

export const orderWizardSchema = z
  .object({
    retailerId: z.string().uuid("Choose the shop this order is for"),
    items: z
      .array(orderLineSchema)
      .min(1, "Add at least one product")
      .max(100, "At most 100 products per order")
      .superRefine((items, ctx) => {
        items.forEach((item, i) => {
          if (item.quantity > item.stock) {
            ctx.addIssue({
              code: "custom",
              path: [i, "quantity"],
              message: `Only ${item.stock} in stock at your branch`,
            });
          }
        });
      }),
    discount: money("Discount"),
  })
  .superRefine((d, ctx) => {
    const total = d.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    if (d.discount >= total && d.items.length) {
      ctx.addIssue({ code: "custom", path: ["discount"], message: "Discount must leave something to pay" });
    }
  });

export const refundSchema = z.object({
  reason: z.string().trim().min(3, "Give a reason of at least 3 characters").max(255),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name"),
  company: z.string().trim().min(2, "Which distributor are you with?"),
  email: emailField,
  phone: z.union([bdPhone, z.literal("")]).optional(),
  branches: z.enum(["1", "2-5", "6-20", "20+"]),
  message: z.string().trim().min(20, "A couple of sentences helps us prepare — at least 20 characters").max(1500),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type ActivateValues = z.infer<typeof activateSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type RegisterStaffValues = z.infer<typeof registerStaffSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type RoleChangeValues = z.infer<typeof roleChangeSchema>;
export type BranchValues = z.infer<typeof branchSchema>;
export type ProductValues = z.infer<typeof productSchema>;
export type AdjustStockValues = z.infer<typeof adjustStockSchema>;
export type RetailerValues = z.infer<typeof retailerSchema>;
export type OrderLine = z.infer<typeof orderLineSchema>;
export type OrderWizardValues = z.infer<typeof orderWizardSchema>;
export type RefundValues = z.infer<typeof refundSchema>;
export type ContactValues = z.infer<typeof contactSchema>;
