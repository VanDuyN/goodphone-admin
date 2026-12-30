import type { Discount, Order, Product, Session, Stats, User } from '@/api/types';

export const admin: User = {
  id: 'admin-1',
  email: 'admin@example.test',
  firstName: 'An',
  lastName: 'Nguyễn',
  phone: '0912345678',
  role: 'admin',
  createdAt: '2026-01-01T00:00:00.000Z',
};

export const session = (number = 1, user = admin): Session => ({
  user,
  accessToken: `access-${number}`,
  refreshToken: `refresh-${number}`,
  expiresIn: 900,
});

export const product: Product = {
  id: 'p1',
  name: 'Pixel 12',
  brand: 'Google',
  price: 15_000_000,
  originalPrice: null,
  stock: 5,
  sold: 2,
  rating: 0,
  ratingCount: 0,
  imageUrl: null,
  isHidden: false,
  createdAt: '2026-05-01T00:00:00.000Z',
  updatedAt: '2026-05-01T00:00:00.000Z',
  specs: { ram: '12 GB' },
  model: null,
  versionName: null,
  versions: [],
  photos: [],
};

export const order: Order = {
  id: 'o1',
  code: 'GP000001',
  isGuest: true,
  status: 'pending',
  cancelledBy: null,
  cancelReason: null,
  recipientName: 'Trần Bình',
  phone: '0912345678',
  itemCount: 1,
  subtotal: 15_000_000,
  discountCode: null,
  discount: 0,
  shippingFee: 30_000,
  total: 15_030_000,
  payment: { method: 'cod', status: 'unpaid', reference: null },
  allowedActions: ['cancel', 'change_delivery', 'advance'],
  nextStatus: 'confirmed',
  return: null,
  customer: null,
  createdAt: '2026-05-01T18:30:00.000Z',
  shippingAddress: { street: '1 Lê Lợi', ward: 'Bến Nghé', district: 'Quận 1', city: 'TP.HCM' },
  note: null,
  items: [
    {
      productId: 'p1',
      name: 'Pixel 12',
      imageUrl: null,
      unitPrice: 15_000_000,
      quantity: 1,
      lineTotal: 15_000_000,
    },
  ],
  history: [{ status: 'pending', at: '2026-05-01T18:30:00.000Z', by: 'guest', name: null }],
  deliveryChange: null,
};

export const discount: Discount = {
  code: 'TET10',
  kind: 'percent',
  value: 10,
  maxAmount: 500_000,
  minSubtotal: 0,
  startsOn: null,
  endsOn: null,
  maxUses: null,
  oncePerCustomer: false,
  isActive: true,
  timesUsed: 0,
  createdAt: '2026-05-01T00:00:00.000Z',
};

export const stats: Stats = {
  ordersByStatus: {
    pending: 0,
    confirmed: 0,
    shipping: 0,
    delivered: 0,
    completed: 0,
    cancelled: 0,
  },
  revenueToday: 0,
  revenueMonth: 0,
  salesByDay: [],
  lowStock: [],
  lowStockTotal: 0,
  openReturns: { requested: 0, accepted: 0 },
};
