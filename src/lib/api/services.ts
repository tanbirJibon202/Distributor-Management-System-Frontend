import { apiBlob, apiRequest, apiUpload, type QueryValue } from "./client";
import type {
  AuditLog,
  AuthResult,
  Branch,
  BranchType,
  CreditStatus,
  DashboardStats,
  InitiatePaymentResult,
  InventoryItem,
  Order,
  OrderDetail,
  OrderStatus,
  Payment,
  PaymentCallbackResult,
  Product,
  ProductUnit,
  Retailer,
  Role,
  User,
} from "@/types/api";

type Query = Record<string, QueryValue>;

const list = async <T>(path: string, query?: Query) => {
  const res = await apiRequest<T[]>(path, { query });
  return {
    data: res.data,
    meta: res.meta ?? { page: 1, limit: res.data.length, total: res.data.length, totalPage: 1 },
  };
};

const one = async <T>(...args: Parameters<typeof apiRequest>) => (await apiRequest<T>(...args)).data;

/* ─── Auth ─────────────────────────────────────────────────────────────── */

export const authApi = {
  login: (body: { email: string; password: string }) =>
    one<AuthResult>("/auth/login", { method: "POST", body, auth: false }),
  verifyEmail: (body: { email: string; otp: string }) =>
    one<AuthResult>("/auth/verify-email", { method: "POST", body, auth: false }),
  resendOtp: (body: { email: string }) =>
    apiRequest<{ email: string }>("/auth/resend-otp", { method: "POST", body, auth: false }),
  forgotPassword: (body: { email: string }) =>
    apiRequest<null>("/auth/forgot-password", { method: "POST", body, auth: false }),
  resetPassword: (body: { email: string; otp: string; newPassword: string }) =>
    apiRequest<null>("/auth/reset-password", { method: "POST", body, auth: false }),
  register: (body: { name: string; email: string; password: string; phone?: string; branchId: string }) =>
    apiRequest<{ email: string }>("/auth/register", { method: "POST", body }),
  logout: () => apiRequest<null>("/auth/logout", { method: "POST", duringSignOut: true }),
  me: () => one<User>("/auth/me"),
};

/* ─── Users ────────────────────────────────────────────────────────────── */

export const userApi = {
  updateMe: (body: { name?: string; phone?: string }) => one<User>("/users/me", { method: "PATCH", body }),
  uploadAvatar: (file: File, onProgress?: (pct: number) => void) =>
    apiUpload<User>("/users/me/image", file, { onProgress }),
  list: (query: Query) => list<User>("/admin/users", query),
  updateRole: (id: string, body: { role: Role; branchId?: string | null }) =>
    one<User>(`/admin/users/${id}/role`, { method: "PATCH", body }),
  deactivate: (id: string) => one<User>(`/admin/users/${id}`, { method: "DELETE" }),
};

/* ─── Branches ─────────────────────────────────────────────────────────── */

export const branchApi = {
  list: () => one<Branch[]>("/branches"),
  create: (body: { name: string; code: string; type: BranchType; location: string }) =>
    one<Branch>("/branches", { method: "POST", body }),
};

/* ─── Products ─────────────────────────────────────────────────────────── */

export type ProductInput = {
  name: string;
  sku: string;
  description?: string;
  category: string;
  unit: ProductUnit;
  price: number;
  costPrice: number;
};

export const productApi = {
  list: (query: Query) => list<Product>("/products", query),
  get: (id: string) => one<Product>(`/products/${id}`),
  create: (body: ProductInput) => one<Product>("/products", { method: "POST", body }),
  update: (id: string, body: Partial<Omit<ProductInput, "sku">>) =>
    one<Product>(`/products/${id}`, { method: "PATCH", body }),
  remove: (id: string) => one<Product>(`/products/${id}`, { method: "DELETE" }),
  uploadImage: (id: string, file: File, onProgress?: (pct: number) => void) =>
    apiUpload<Product>(`/products/${id}/image`, file, { onProgress }),
};

/* ─── Inventory ────────────────────────────────────────────────────────── */

export const inventoryApi = {
  list: (query: Query) => list<InventoryItem>("/inventory", query),
  adjust: (body: { productId: string; branchId: string; quantity: number; reason: string }) =>
    one<InventoryItem>("/inventory/adjust", { method: "PATCH", body }),
};

/* ─── Retailers ────────────────────────────────────────────────────────── */

export type RetailerInput = {
  shopName: string;
  ownerName: string;
  phone: string;
  email?: string;
  address: string;
  routeArea: string;
  creditLimit?: number;
};

export const retailerApi = {
  list: (query: Query) => list<Retailer>("/retailers", query),
  create: (body: RetailerInput) => one<Retailer>("/retailers", { method: "POST", body }),
  remove: (id: string) => one<Retailer>(`/retailers/${id}`, { method: "DELETE" }),
  creditStatus: (id: string) => one<CreditStatus>(`/retailers/${id}/credit-status`),
};

/* ─── Orders ───────────────────────────────────────────────────────────── */

export const orderApi = {
  list: (query: Query) => list<Order>("/orders", query),
  get: (id: string) => one<OrderDetail>(`/orders/${id}`),
  create: (body: { retailerId: string; items: { productId: string; quantity: number }[]; discount?: number }) =>
    one<Order>("/orders", { method: "POST", body }),
  updateStatus: (id: string, status: OrderStatus) =>
    one<Order>(`/orders/${id}/status`, { method: "PATCH", body: { status } }),
  invoice: (id: string) => apiBlob(`/orders/${id}/invoice`),
  emailInvoice: (id: string) => apiRequest<{ message: string }>(`/orders/${id}/invoice/email`, { method: "POST" }),
};

/* ─── Payments ─────────────────────────────────────────────────────────── */

export const paymentApi = {
  initiate: (orderId: string) =>
    one<InitiatePaymentResult>("/payments/initiate", { method: "POST", body: { orderId } }),
  get: (id: string) => one<Payment>(`/payments/${id}`),
  refund: (id: string, reason: string) =>
    one<Payment>(`/payments/${id}/refund`, { method: "POST", body: { reason } }),
  /** bKash's browser return, forwarded to the backend, which verifies with the gateway. */
  callback: (paymentID: string, status: string) =>
    apiRequest<PaymentCallbackResult>("/payments/callback", { query: { paymentID, status }, auth: false }),
};

/* ─── Admin ────────────────────────────────────────────────────────────── */

export const adminApi = {
  stats: () => one<DashboardStats>("/admin/dashboard-stats"),
  auditLogs: (query: Query) => list<AuditLog>("/admin/audit-logs", query),
};
