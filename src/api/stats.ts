import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { get } from './client';
import type { Sales, Stats } from './types';

export const statsQuery = () =>
  queryOptions({
    queryKey: ['stats', 'overview'],
    queryFn: ({ signal }) => get<Stats>('/admin/stats', { signal }),
  });
export const salesQuery = (from: string, to: string) =>
  queryOptions({
    queryKey: ['stats', 'sales', from, to],
    queryFn: ({ signal }) => get<Sales>('/admin/stats/sales', { params: { from, to }, signal }),
    placeholderData: keepPreviousData,
  });
