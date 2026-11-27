/**
 * Shapes of the DMS backend's responses. Prisma serialises Decimal columns as
 * strings, so every money field is typed `Money` and converted at the edge
 * with `toNumber()` rather than trusted to be a number.
 */
export type Money = string | number;

export type Role = "SUPER_ADMIN" | "BRANCH_MANAGER" | "FIELD_SR";
export type OrderStatus = "PENDING" | "APPROVED" | "DISPATCHED" | "DELIVERED" | "CANCELLED";
export type PaymentStatus = "UNPAID" | "PARTIALLY_PAID" | "PAID" | "FAILED" | "REFUNDED";
export type PaymentMethod = "BKASH" | "BANK_TRANSFER";
export type BranchType = "CENTRAL" | "DEPOT" | "BRANCH";
export type ProductUnit = "PCS" | "CTN" | "KG";

export type Meta = { page: number; limit: number; total: number; totalPage: number };

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  meta?: Meta;
  data: T;
};

export type Paginated<T> = { meta: Meta; data: T[] };

export type ApiFieldError = { path: string; message: string };

export type BranchRef = { id: string; name: string; code: string };

export type Branch = BranchRef & {
  type: BranchType;
  location: string;
  createdAt: string;
  updatedAt: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  branchId: string | null;
  imageUrl: string | null;
  createdAt: string;
  branch?: BranchRef | null;
};

export type AuthResult = {
  user: User;
  accessToken: string;
  refreshToken: string;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  category: string;
  unit: ProductUnit;
  price: Money;
  costPrice: Money;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InventoryItem = {
  id: string;
  branchId: string;
  productId: string;
  stock: number;
  updatedAt: string;
  product: Pick<Product, "id" | "name" | "sku" | "unit" | "price">;
  branch: BranchRef;
};

export type Retailer = {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  email: string | null;
  address: string;
  routeArea: string;
  creditLimit: Money;
  dueBalance: Money;
  createdAt: string;
  updatedAt: string;
};

export type CreditStatus = {
  creditLimit: Money;
  dueBalance: Money;
  availableCredit: number;
};

export type OrderItem = {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: Money;
  subTotal: Money;
  product?: Pick<Product, "id" | "name" | "sku" | "unit">;
};

export type Payment = {
  id: string;
  orderId: string;
  transactionId: string | null;
  gatewayPaymentId: string | null;
  amount: Money;
  provider: PaymentMethod;
  status: PaymentStatus;
  refundTrxId: string | null;
  refundAmount: Money | null;
  refundReason: string | null;
  refundedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Order = {
  id: string;
  invoiceNo: string;
  branchId: string;
  srId: string;
  retailerId: string;
  totalAmount: Money;
  discount: Money;
  payableAmount: Money;
  paidAmount: Money;
  dueDate: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  retailer: Retailer;
};

export type OrderDetail = Order & {
  branch: BranchRef;
  sr: { id: string; name: string; email: string };
  payments: Payment[];
};

export type AuditLog = {
  id: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  details: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string; role: Role };
};

export type DashboardStats = {
  totals: { users: number; branches: number; products: number; retailers: number; orders: number };
  orders: { byStatus: Record<OrderStatus, number>; unpaid: number };
  money: { collectedRevenue: Money; outstandingDue: Money };
  inventory: { lowStockThreshold: number; lowStockItems: number };
  recentOrders: Array<
    Pick<Order, "id" | "invoiceNo" | "payableAmount" | "status" | "paymentStatus" | "createdAt"> & {
      retailer: Pick<Retailer, "id" | "shopName">;
    }
  >;
};

export type InitiatePaymentResult = { paymentId: string; paymentID: string; bkashURL: string };

export type PaymentCallbackResult = { message: string; order?: Order };
