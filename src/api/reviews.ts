import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { get, put, remove, segment } from './client';
import type { Page, Review, ReviewFilters } from './types';

const path = (id: string) => `/admin/reviews/${segment(id)}`;

export const reviewsQuery = (filters: ReviewFilters & { limit?: number }) =>
  queryOptions({
    queryKey: ['reviews', 'list', filters],
    queryFn: ({ signal }) => get<Page<Review>>('/admin/reviews', { params: filters, signal }),
    placeholderData: keepPreviousData,
  });
export const replyToReview = (id: string, text: string) =>
  put<Review>(`${path(id)}/reply`, { text });
export const deleteReply = (id: string) => remove(`${path(id)}/reply`);
export const deleteReview = (id: string) => remove(path(id));
