import { screen, waitFor, within } from '@testing-library/react';
import i18n from 'i18next';
import { beforeEach, expect, it } from 'vitest';
import type { Product } from '@/api/types';
import { product } from './support/data';
import { renderApp } from './support/render-app';
import { api, failure, http, HttpResponse, page, server } from './support/server';

const t = i18n.t.bind(i18n);
let current: Product;
let sent: unknown[];

beforeEach(() => {
  current = product;
  sent = [];
  server.use(
    http.get(api('/brands'), () =>
      HttpResponse.json({ items: [{ name: 'Google', productCount: 1 }] }),
    ),
    http.get(api('/admin/products/p1'), () => HttpResponse.json(current)),
    http.get(api('/admin/products/p1/history'), () => HttpResponse.json(page([]))),
    http.get(api('/admin/products'), () => HttpResponse.json(page([current]))),
    http.patch(api('/admin/products/p1'), async ({ request }) => {
      const change = (await request.json()) as Partial<Product>;
      sent.push(change);
      current = { ...current, ...change };
      return HttpResponse.json(current);
    }),
  );
});

const field = (label: string) => screen.findByRole('textbox', { name: new RegExp(`^${label}`) });

it('saves only the field that was changed', async () => {
  const { user } = renderApp('/products/p1');
  const name = await field(t('products.name'));
  await user.clear(name);
  await user.type(name, 'Pixel 12a');
  await user.click(screen.getByRole('button', { name: t('common.save') }));
  await screen.findByText(t('products.saved'));
  expect(sent).toEqual([{ name: 'Pixel 12a' }]);
});

it('shows the new stock when an order took one meanwhile, and keeps the rest', async () => {
  const { user } = renderApp('/products/p1');
  const stock = await field(t('products.stock'));
  const name = await field(t('products.name'));
  await user.clear(name);
  await user.type(name, 'Pixel 12a');
  await user.clear(stock);
  await user.type(stock, '9');
  current = { ...current, stock: 4 };
  server.use(
    http.patch(
      api('/admin/products/p1'),
      async ({ request }) => {
        sent.push(await request.json());
        return failure(409, 'STOCK_CHANGED');
      },
      { once: true },
    ),
  );
  await user.click(screen.getByRole('button', { name: t('common.save') }));
  await waitFor(() => expect(stock).toHaveValue('4'));
  expect(name).toHaveValue('Pixel 12a');
  await user.clear(stock);
  await user.type(stock, '8');
  await user.click(screen.getByRole('button', { name: t('common.save') }));
  await screen.findByText(t('products.saved'));
  expect(sent).toEqual([
    { name: 'Pixel 12a', stock: 9, expectedStock: 5 },
    { name: 'Pixel 12a', stock: 8, expectedStock: 4 },
  ]);
});

it('does not send a new product with mistakes', async () => {
  const { user } = renderApp('/products/new');
  await field(t('products.name'));
  await user.click(screen.getByRole('button', { name: t('products.add') }));
  await screen.findByText(t('products.invalid.name'));
  expect(screen.getByText(t('products.invalid.price'))).toBeVisible();
});

it('hides a product from the list', async () => {
  const { user } = renderApp('/products');
  await user.click(
    await screen.findByRole('button', { name: t('products.hideNamed', { name: product.name }) }),
  );
  await screen.findByRole('button', { name: t('products.showNamed', { name: product.name }) });
  expect(sent).toEqual([{ isHidden: true }]);
});

it('deletes a product only after asking', async () => {
  let deleted = 0;
  server.use(
    http.delete(api('/admin/products/p1'), () => {
      deleted += 1;
      return new HttpResponse(null, { status: 204 });
    }),
  );
  const { router, user } = renderApp('/products/p1');
  await field(t('products.name'));
  await user.click(screen.getByRole('button', { name: t('common.delete') }));
  const dialog = await screen.findByRole('alertdialog');
  expect(deleted).toBe(0);
  await user.click(within(dialog).getByRole('button', { name: t('common.delete') }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/products'));
  expect(deleted).toBe(1);
});
