import { screen, waitFor } from '@testing-library/react';
import i18n from 'i18next';
import { expect, it } from 'vitest';
import { useSession } from '@/stores/session';
import { admin, order, session } from './support/data';
import { renderApp } from './support/render-app';
import { api, failure, http, HttpResponse, page, server } from './support/server';

const t = i18n.t.bind(i18n);
const fillIn = async (user: ReturnType<typeof renderApp>['user']) => {
  await user.type(await screen.findByLabelText(t('signIn.email')), 'admin@example.test');
  await user.type(screen.getByLabelText(t('signIn.password')), 'a-test-password');
  await user.click(screen.getByRole('button', { name: t('signIn.submit') }));
};

it('sends a visitor to sign in and back to the page they wanted', async () => {
  server.use(
    http.post(api('/auth/login'), () => HttpResponse.json(session())),
    http.get(api('/me'), () => HttpResponse.json(admin)),
    http.get(api('/admin/orders'), () => HttpResponse.json(page([order]))),
  );
  const { router, user } = renderApp('/orders?status=pending', { signedIn: false });
  await screen.findByRole('heading', { name: t('signIn.title') });
  expect(router.state.location.pathname).toBe('/login');
  await fillIn(user);
  await screen.findByText(order.code);
  expect(router.state.location.pathname + router.state.location.search).toBe(
    '/orders?status=pending',
  );
});

it('refuses a customer at sign-in and ends their session', async () => {
  let ended = '';
  server.use(
    http.post(api('/auth/login'), () =>
      HttpResponse.json(session(1, { ...admin, role: 'customer' })),
    ),
    http.post(api('/auth/logout'), async ({ request }) => {
      ended = ((await request.json()) as { refreshToken: string }).refreshToken;
      return new HttpResponse(null, { status: 204 });
    }),
  );
  const { user } = renderApp('/login', { signedIn: false });
  await fillIn(user);
  await screen.findByText(t('signIn.reason.notAdmin'));
  await waitFor(() => expect(ended).toBe('refresh-1'));
  expect(useSession.getState().refreshToken).toBeNull();
});

it('explains a wrong password by the code of the API', async () => {
  server.use(http.post(api('/auth/login'), () => failure(401, 'INVALID_CREDENTIALS')));
  const { user } = renderApp('/login', { signedIn: false });
  await fillIn(user);
  expect(await screen.findByText(t('errors.code.INVALID_CREDENTIALS'))).toBeVisible();
});

it('puts out somebody who is no longer an admin', async () => {
  const { router } = renderApp('/orders');
  server.use(http.get(api('/me'), () => HttpResponse.json({ ...admin, role: 'customer' })));
  await screen.findByText(t('signIn.reason.notAdmin'));
  expect(router.state.location.pathname).toBe('/login');
});

it('starts in Vietnamese and remembers English', async () => {
  const { user } = renderApp('/login', { signedIn: false });
  await screen.findByRole('heading', { name: 'Đăng nhập quản lý' });
  await user.click(screen.getByRole('button', { name: 'English' }));
  await screen.findByRole('heading', { name: i18n.getFixedT('en')('signIn.title') });
  expect(document.documentElement.lang).toBe('en');
  expect(localStorage.getItem('goodphone-admin.language')).toBe('en');
});
