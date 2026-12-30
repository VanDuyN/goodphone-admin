import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { get, patch, post, segment } from './client';
import type { DeliveryInput, Order, OrderFilters, OrderStatus, OrderSummary, Page } from './types';

const path = (id: string) => `/admin/orders/${segment(id)}`;

export const ordersQuery = (filters: OrderFilters & { limit?: number }) =>
  queryOptions({
    queryKey: ['orders', 'list', filters],
    queryFn: ({ signal }) => get<Page<OrderSummary>>('/admin/orders', { params: filters, signal }),
    placeholderData: keepPreviousData,
  });

export const orderQuery = (id: string) =>
  queryOptions({
    queryKey: ['orders', 'detail', id],
    queryFn: ({ signal }) => get<Order>(path(id), { signal }),
  });

/** `from` is the status on the screen, so that two people cannot move an order twice. */
export const advanceOrder = (id: string, from: OrderStatus) =>
  post<Order>(`${path(id)}/advance`, { from });
export const cancelOrder = (id: string, reason: string) =>
  post<Order>(`${path(id)}/cancel`, { reason });
export const changeDelivery = (id: string, input: Partial<DeliveryInput>) =>
  patch<Order>(`${path(id)}/delivery`, input);
export const acceptReturn = (id: string) => post<Order>(`${path(id)}/return/accept`);
export const rejectReturn = (id: string, reason: string) =>
  post<Order>(`${path(id)}/return/reject`, { reason });
export const refundReturn = (id: string, restock: boolean) =>
  post<Order>(`${path(id)}/return/refund`, { restock });

/** The orders of a list as a CSV file: the same filters, every page. */
export function exportOrders({ page, ...filters }: OrderFilters) {
  return get<Blob>('/admin/orders/export', {
    params: filters,
    responseType: 'blob',
    timeout: 60_000,
  });
}
