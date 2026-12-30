import { screen, waitFor, within } from '@testing-library/react';
import i18n from 'i18next';
import { describe, expect, it } from 'vitest';
import type { Order } from '@/api/types';
import { order } from './support/data';
import { renderApp } from './support/render-app';
import { api, failure, http, HttpResponse, page, server } from './support/server';

const t = i18n.t.bind(i18n);

/** Serves one order and keeps what was posted to it. */
function serveOrder(first: Order) {
  const state = { order: first, sent: [] as { step: string; body: unknown }[] };
  server.use(
    http.get(api('/admin/orders/o1'), () => HttpResponse.json(state.order)),
    http.post(api('/admin/orders/o1/*'), async ({ request }) => {
      const text = await request.text();
      state.sent.push({
        step: new URL(request.url).pathname.split('/o1/')[1] ?? '',
        body: text ? JSON.parse(text) : null,
      });
      return HttpResponse.json(state.order);
    }),
  );
  return state;
}

describe('list', () => {
  it('asks for the filters in the address and shows the orders', async () => {
    let asked = '';
    server.use(
      http.get(api('/admin/orders'), ({ request }) => {
        asked = new URL(request.url).search;
        return HttpResponse.json(page([order]));
      }),
    );
    renderApp('/orders?status=pending&q=an&page=2');
    expect(await screen.findByRole('link', { name: new RegExp(order.code) })).toHaveAttribute(
      'href',
      '/orders/o1',
    );
    expect(Object.fromEntries(new URLSearchParams(asked))).toMatchObject({
      status: 'pending',
      q: 'an',
      page: '2',
    });
  });

  it('tells an empty shop from a filter that finds nothing', async () => {
    server.use(http.get(api('/admin/orders'), () => HttpResponse.json(page([]))));
    const { router } = renderApp('/orders');
    await screen.findByText(t('orders.empty'));
    await router.navigate('/orders?status=shipping');
    await screen.findByText(t('orders.noMatch'));
  });

  it('offers to try again after an error', async () => {
    server.use(http.get(api('/admin/orders'), () => failure(400, 'VALIDATION_ERROR')));
    const { user } = renderApp('/orders');
    const retry = await screen.findByRole('button', { name: t('common.retry') });
    server.use(http.get(api('/admin/orders'), () => HttpResponse.json(page([order]))));
    await user.click(retry);
    await screen.findByText(order.code);
  });
});

describe('one order', () => {
  it('offers only the steps the server allows', async () => {
    serveOrder({ ...order, status: 'cancelled', allowedActions: [], nextStatus: null });
    renderApp('/orders/o1');
    await screen.findByText(order.recipientName);
    expect(screen.queryByRole('button', { name: t('orders.cancel') })).toBeNull();
    expect(screen.queryByRole('button', { name: t('orders.editDelivery') })).toBeNull();
  });

  it('moves the order on from the status on the screen', async () => {
    const state = serveOrder(order);
    const { user } = renderApp('/orders/o1');
    const button = await screen.findByRole('button', { name: t('orders.advance.confirmed') });
    state.order = { ...order, status: 'confirmed', nextStatus: 'shipping' };
    await user.click(button);
    await screen.findByRole('button', { name: t('orders.advance.shipping') });
    expect(state.sent).toEqual([{ step: 'advance', body: { from: 'pending' } }]);
  });

  it('asks before completing an order', async () => {
    const state = serveOrder({ ...order, status: 'delivered', nextStatus: 'completed' });
    const { user } = renderApp('/orders/o1');
    await user.click(await screen.findByRole('button', { name: t('orders.advance.completed') }));
    const dialog = await screen.findByRole('alertdialog');
    expect(state.sent).toEqual([]);
    await user.click(within(dialog).getByRole('button', { name: t('orders.advance.completed') }));
    await waitFor(() => expect(state.sent).toHaveLength(1));
  });

  it('cancels only with a reason of ten characters', async () => {
    const state = serveOrder(order);
    const { user } = renderApp('/orders/o1');
    await user.click(await screen.findByRole('button', { name: t('orders.cancel') }));
    const dialog = await screen.findByRole('alertdialog');
    const confirm = within(dialog).getByRole('button', { name: t('orders.cancel') });
    const reason = within(dialog).getByRole('textbox');
    await user.type(reason, 'ngắn');
    await user.click(confirm);
    await within(dialog).findByText(t('orders.reasonInvalid'));
    expect(state.sent).toEqual([]);
    await user.clear(reason);
    await user.type(reason, '  Khách đổi ý rồi  ');
    await user.click(confirm);
    await waitFor(() =>
      expect(state.sent).toEqual([{ step: 'cancel', body: { reason: 'Khách đổi ý rồi' } }]),
    );
  });

  it('loads the order again when somebody else was quicker', async () => {
    const state = serveOrder(order);
    const { user } = renderApp('/orders/o1');
    const button = await screen.findByRole('button', { name: t('orders.advance.confirmed') });
    server.use(
      http.post(api('/admin/orders/o1/advance'), () => failure(409, 'INVALID_STATUS_CHANGE')),
    );
    state.order = { ...order, status: 'confirmed', nextStatus: 'shipping' };
    await user.click(button);
    await screen.findByText(t('errors.code.INVALID_STATUS_CHANGE'));
    await screen.findByRole('button', { name: t('orders.advance.shipping') });
  });

  it('refunds a return only once it is said whether the phone can be sold again', async () => {
    const state = serveOrder({
      ...order,
      status: 'delivered',
      nextStatus: null,
      allowedActions: ['refund_return'],
      return: {
        status: 'accepted',
        reason: 'Màn hình bị sọc',
        answer: null,
        requestedAt: order.createdAt,
        decidedAt: order.createdAt,
        refundedAt: null,
      },
    });
    const { user } = renderApp('/orders/o1');
    await user.click(await screen.findByRole('button', { name: t('orders.return.refund') }));
    const dialog = await screen.findByRole('alertdialog');
    const confirm = within(dialog).getByRole('button', { name: t('orders.return.refund') });
    await user.click(confirm);
    expect(state.sent).toEqual([]);
    const [, no] = within(dialog).getAllByRole('radio');
    if (!no) throw new Error('No second choice');
    await user.click(no);
    await user.click(confirm);
    await waitFor(() =>
      expect(state.sent).toEqual([{ step: 'return/refund', body: { restock: false } }]),
    );
  });
});
