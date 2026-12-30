import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { get, patch, post, segment } from './client';
import type { Discount, DiscountFilters, DiscountInput, DiscountLimits, Page } from './types';

export const discountsQuery = (filters: DiscountFilters) =>
  queryOptions({
    queryKey: ['discounts', 'list', filters],
    queryFn: ({ signal }) => get<Page<Discount>>('/admin/discounts', { params: filters, signal }),
    placeholderData: keepPreviousData,
  });
export const createDiscount = (input: DiscountInput) => post<Discount>('/admin/discounts', input);
export const updateDiscount = (code: string, limits: Partial<DiscountLimits>) =>
  patch<Discount>(`/admin/discounts/${segment(code)}`, limits);
