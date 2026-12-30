import { screen, waitFor, within } from '@testing-library/react';
import i18n from 'i18next';
import { expect, it } from 'vitest';
import type { Customer, Review } from '@/api/types';
import { discount, order, stats } from './support/data';
import { renderApp } from './support/render-app';
import { api, failure, http, HttpResponse, page, server } from './support/server';

const t = i18n.t.bind(i18n);

const review: Review = {
  id: 'r1',
  rating: 2,
  comment: 'Pin yếu',
  authorName: 'Lê Chi',
  createdAt: order.createdAt,
  updatedAt: order.createdAt,
  reply: null,
  product: { id: 'p1', name: 'Pixel 12', imageUrl: null },
};
const customer: Customer = {
  id: 'c1',
  email: 'chi@example.test',
  firstName: 'Chi',
  lastName: 'Lê',
  phone: '0912345678',
  createdAt: order.createdAt,
  orderCount: 1,
  totalSpent: 0,
  isBlocked: false,
};
const sales = { from: '', to: '', orders: 0, revenue: 0, days: [], topProducts: [] };

it('does not call the queue empty while the reviews cannot be counted', async () => {
  server.use(
    http.get(api('/admin/stats'), () => HttpResponse.json(stats)),
    http.get(api('/admin/stats/sales'), () => HttpResponse.json(sales)),
    http.get(api('/admin/reviews'), () => failure(400, 'VALIDATION_ERROR')),
  );
  const { user } = renderApp('/');
  const retry = await screen.findByRole('button', { name: t('common.retry') });
  expect(screen.queryByText(t('dashboard.queueEmpty'))).toBeNull();
  server.use(http.get(api('/admin/reviews'), () => HttpResponse.json(page([]))));
  await user.click(retry);
  await screen.findByText(t('dashboard.queueEmpty'));
});

it('creates a discount and shows a code that is taken at its field', async () => {
  let sent: unknown;
  server.use(
    http.get(api('/admin/discounts'), () => HttpResponse.json(page([discount]))),
    http.post(api('/admin/discounts'), () => failure(409, 'DISCOUNT_EXISTS'), { once: true }),
  );
  const { user } = renderApp('/discounts');
  await screen.findByText(discount.code);
  await user.click(screen.getByRole('button', { name: t('discounts.add') }));
  const dialog = await screen.findByRole('dialog');
  const text = (label: string) =>
    within(dialog).getByRole('textbox', { name: new RegExp(`^${label}`) });
  await user.type(text(t('discounts.code')), 'tet10');
  await user.type(text(t('discounts.percentValue')), '10');
  const save = within(dialog).getByRole('button', { name: t('discounts.add') });
  await user.click(save);
  await waitFor(() => expect(text(t('discounts.code'))).toBeInvalid());

  server.use(
    http.post(api('/admin/discounts'), async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json({ ...discount, code: 'TET11' }, { status: 201 });
    }),
  );
  await user.clear(text(t('discounts.code')));
  await user.type(text(t('discounts.code')), 'tet11');
  await user.click(save);
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(sent).toMatchObject({ code: 'TET11', kind: 'percent', value: 10, minSubtotal: 0 });
});

it('answers a review', async () => {
  let sent: unknown;
  server.use(
    http.get(api('/admin/reviews'), () => HttpResponse.json(page([review]))),
    http.put(api('/admin/reviews/r1/reply'), async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json({ ...review, reply: { text: 'Xin lỗi', at: order.createdAt } });
    }),
  );
  const { user } = renderApp('/reviews');
  await screen.findByText(review.comment);
  await user.click(screen.getByRole('button', { name: t('reviews.reply') }));
  await user.type(
    screen.getByRole('textbox', { name: new RegExp(`^${t('reviews.replyLabel')}`) }),
    'Xin lỗi',
  );
  await user.click(screen.getByRole('button', { name: t('reviews.send') }));
  await waitFor(() => expect(sent).toEqual({ text: 'Xin lỗi' }));
});

it('deletes a review only after asking', async () => {
  let deleted = 0;
  server.use(
    http.get(api('/admin/reviews'), () => HttpResponse.json(page([review]))),
    http.delete(api('/admin/reviews/r1'), () => {
      deleted += 1;
      return new HttpResponse(null, { status: 204 });
    }),
  );
  const { user } = renderApp('/reviews');
  await user.click(await screen.findByRole('button', { name: t('reviews.deleteReview') }));
  const dialog = await screen.findByRole('alertdialog');
  expect(deleted).toBe(0);
  await user.click(within(dialog).getAllByRole('button').at(-1) as HTMLElement);
  await waitFor(() => expect(deleted).toBe(1));
});

it('blocks a customer after asking', async () => {
  let blocked = false;
  server.use(
    http.get(api('/admin/customers/c1'), () =>
      HttpResponse.json({ ...customer, isBlocked: blocked }),
    ),
    http.get(api('/admin/orders'), () => HttpResponse.json(page([]))),
    http.post(api('/admin/customers/c1/block'), () => {
      blocked = true;
      return HttpResponse.json({ ...customer, isBlocked: true });
    }),
  );
  const { user } = renderApp('/customers/c1');
  await user.click(await screen.findByRole('button', { name: t('customers.block') }));
  const dialog = await screen.findByRole('alertdialog');
  expect(blocked).toBe(false);
  await user.click(within(dialog).getByRole('button', { name: t('customers.block') }));
  await screen.findByRole('button', { name: t('customers.unblock') });
});
