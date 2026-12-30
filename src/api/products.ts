import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { get, patch, post, put, remove, segment } from './client';
import type {
  Page,
  Product,
  ProductEvent,
  ProductFilters,
  ProductInput,
  ProductPatch,
  ProductSummary,
} from './types';

const path = (id: string) => `/admin/products/${segment(id)}`;
const picture = (file: File) => {
  const form = new FormData();
  form.append('image', file);
  return form;
};
// A phone photo over a slow line takes longer than an ordinary request.
const upload = { timeout: 120_000 };

export const productsQuery = (filters: ProductFilters) =>
  queryOptions({
    queryKey: ['products', 'list', filters],
    queryFn: ({ signal }) =>
      get<Page<ProductSummary>>('/admin/products', { params: filters, signal }),
    placeholderData: keepPreviousData,
  });

export const productQuery = (id: string) =>
  queryOptions({
    queryKey: ['products', 'detail', id],
    queryFn: ({ signal }) => get<Product>(path(id), { signal }),
  });

export const productHistoryQuery = (id: string, page: number) =>
  queryOptions({
    queryKey: ['products', 'history', id, page],
    queryFn: ({ signal }) =>
      get<Page<ProductEvent>>(`${path(id)}/history`, { params: { page, limit: 10 }, signal }),
    placeholderData: keepPreviousData,
  });

export const brandsQuery = () =>
  queryOptions({
    queryKey: ['products', 'brands'],
    queryFn: ({ signal }) =>
      get<{ items: { name: string; productCount: number }[] }>('/brands', { signal }),
    staleTime: 5 * 60_000,
  });

export function createProduct(input: ProductInput, image: File | null) {
  if (!image) return post<Product>('/admin/products', input);
  const form = picture(image);
  form.append('data', JSON.stringify(input));
  return post<Product>('/admin/products', form, upload);
}
export const updateProduct = (id: string, changes: ProductPatch) =>
  patch<Product>(path(id), changes);
export const deleteProduct = (id: string) => remove(path(id));
export const replaceImage = (id: string, file: File) =>
  put<Product>(`${path(id)}/image`, picture(file), upload);
export const addPhoto = (id: string, file: File) =>
  post<Product>(`${path(id)}/photos`, picture(file), upload);
export const deletePhoto = (id: string, photoId: string) =>
  remove(`${path(id)}/photos/${segment(photoId)}`);
