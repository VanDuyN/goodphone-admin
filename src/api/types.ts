// The shapes of goodphone-backend/docs/API.md that this site uses.

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface Page<T> {
  items: T[];
  pagination: Pagination;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: 'customer' | 'admin';
  createdAt: string;
}
export interface Session {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export const SPEC_GROUPS = {
  screen: ['screenSize', 'screenTechnology', 'screenFeature'],
  rearCamera: ['rearCamera', 'rearVideo'],
  frontCamera: ['frontCamera', 'frontVideo'],
  processor: ['chipset'],
  memory: ['ram', 'rom'],
  battery: ['battery', 'charger'],
  connectivity: ['operatingSystem', 'network', 'wifi', 'bluetooth', 'gps'],
  other: ['waterproof', 'audio'],
} as const;
export type SpecGroup = keyof typeof SPEC_GROUPS;
export type SpecField = (typeof SPEC_GROUPS)[SpecGroup][number];
export const SPEC_FIELDS = Object.values(SPEC_GROUPS).flat() as SpecField[];
export type Specs = Record<SpecField, string>;

export interface ProductSummary {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number | null;
  stock: number;
  sold: number;
  rating: number;
  ratingCount: number;
  imageUrl: string | null;
  isHidden: boolean;
}
export interface ProductVersion {
  id: string;
  versionName: string;
  price: number;
  stock: number;
  imageUrl: string | null;
}
export interface Product extends ProductSummary {
  createdAt: string;
  updatedAt: string;
  specs: Partial<Specs>;
  model: string | null;
  versionName: string | null;
  versions: ProductVersion[];
  photos: { id: string; url: string }[];
}
export interface ProductInput {
  name: string;
  brand: string;
  price: number;
  originalPrice: number | null;
  stock: number;
  isHidden: boolean;
  model: string | null;
  versionName: string | null;
  specs: Partial<Specs>;
}
export type ProductPatch = Partial<ProductInput> & { expectedStock?: number };

type HistoryValue = string | number | boolean | null;
export interface ProductEvent {
  at: string;
  action: 'created' | 'changed' | 'deleted';
  name: string | null;
  changes: { field: string; from: HistoryValue; to: HistoryValue }[];
}

export const PRODUCT_SORTS = [
  'newest',
  'name',
  'price_asc',
  'price_desc',
  'stock_asc',
  'best_selling',
  'top_rated',
] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];
export interface ProductFilters {
  page: number;
  q?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  onSale?: boolean;
  maxStock?: number;
  isHidden?: boolean;
  sort?: ProductSort;
}

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'shipping',
  'delivered',
  'completed',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const RETURN_STATUSES = ['requested', 'accepted', 'rejected', 'refunded'] as const;
export type ReturnStatus = (typeof RETURN_STATUSES)[number];
export type OrderAction =
  'cancel' | 'change_delivery' | 'advance' | 'accept_return' | 'reject_return' | 'refund_return';

export interface ShippingAddress {
  street: string;
  ward: string;
  district: string;
  city: string;
}
export interface OrderReturn {
  status: ReturnStatus;
  reason: string;
  answer: string | null;
  requestedAt: string;
  decidedAt: string | null;
  refundedAt: string | null;
}
export interface OrderSummary {
  id: string;
  code: string;
  isGuest: boolean;
  status: OrderStatus;
  cancelledBy: 'customer' | 'admin' | null;
  cancelReason: string | null;
  recipientName: string;
  phone: string;
  itemCount: number;
  subtotal: number;
  discountCode: string | null;
  discount: number;
  shippingFee: number;
  total: number;
  payment: {
    method: 'cod' | 'mock_card';
    status: 'unpaid' | 'paid' | 'refunded';
    reference: string | null;
  };
  allowedActions: OrderAction[];
  nextStatus: OrderStatus | null;
  return: OrderReturn | null;
  customer: { id: string; email: string; firstName: string; lastName: string } | null;
  createdAt: string;
}
export interface Order extends OrderSummary {
  shippingAddress: ShippingAddress;
  note: string | null;
  items: {
    productId: string;
    name: string;
    imageUrl: string | null;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  history: {
    status: OrderStatus;
    at: string;
    by: 'customer' | 'guest' | 'admin' | null;
    name: string | null;
  }[];
  deliveryChange: { at: string; by: 'customer' | 'guest' | 'admin' | null } | null;
}
export interface DeliveryInput {
  recipientName: string;
  phone: string;
  shippingAddress: ShippingAddress;
  note: string;
}

export const ORDER_GROUPS = ['active', 'completed', 'cancelled'] as const;
export const ORDER_SORTS = ['newest', 'oldest', 'highest_total'] as const;
export interface OrderFilters {
  page: number;
  q?: string;
  status?: OrderStatus;
  group?: (typeof ORDER_GROUPS)[number];
  returnStatus?: ReturnStatus;
  customer?: string;
  from?: string;
  to?: string;
  sort?: (typeof ORDER_SORTS)[number];
}

export interface Customer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
  isBlocked: boolean;
}
export const CUSTOMER_SORTS = ['newest', 'top_spending'] as const;
export interface CustomerFilters {
  page: number;
  q?: string;
  isBlocked?: boolean;
  sort?: (typeof CUSTOMER_SORTS)[number];
}

export interface DiscountLimits {
  maxAmount: number | null;
  minSubtotal: number;
  startsOn: string | null;
  endsOn: string | null;
  maxUses: number | null;
  oncePerCustomer: boolean;
  isActive: boolean;
}
export interface DiscountInput extends DiscountLimits {
  code: string;
  kind: 'percent' | 'amount';
  value: number;
}
export interface Discount extends DiscountInput {
  timesUsed: number;
  createdAt: string;
}
export interface DiscountFilters {
  page: number;
  isActive?: boolean;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  reply: { text: string; at: string } | null;
  product: { id: string; name: string; imageUrl: string | null };
}
export interface ReviewFilters {
  page: number;
  rating?: number;
  answered?: boolean;
  product?: string;
}

export interface SalesDay {
  day: string;
  orders: number;
  revenue: number;
}
export interface Stats {
  ordersByStatus: Record<OrderStatus, number>;
  revenueToday: number;
  revenueMonth: number;
  salesByDay: SalesDay[];
  lowStock: ProductSummary[];
  lowStockTotal: number;
  openReturns: { requested: number; accepted: number };
}
export interface Sales {
  from: string;
  to: string;
  orders: number;
  revenue: number;
  days: SalesDay[];
  topProducts: { productId: string; name: string; quantity: number; amount: number }[];
}
