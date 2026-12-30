import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { get, post, segment } from './client';
import type { Customer, CustomerFilters, Page } from './types';

const path = (id: string) => `/admin/customers/${segment(id)}`;

export const customersQuery = (filters: CustomerFilters) =>
  queryOptions({
    queryKey: ['customers', 'list', filters],
    queryFn: ({ signal }) => get<Page<Customer>>('/admin/customers', { params: filters, signal }),
    placeholderData: keepPreviousData,
  });
export const customerQuery = (id: string) =>
  queryOptions({
    queryKey: ['customers', 'detail', id],
    queryFn: ({ signal }) => get<Customer>(path(id), { signal }),
  });
export const setBlocked = (id: string, blocked: boolean) =>
  post<Customer>(`${path(id)}/${blocked ? 'block' : 'unblock'}`);
