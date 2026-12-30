import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { App } from '@/app/app';
import { createQueryClient } from '@/app/query-client';
import { routes } from '@/app/router';
import { useSession } from '@/stores/session';
import { admin, session } from './data';
import { api, http, HttpResponse, server } from './server';

/** The real site at an address, with only the server played by msw. */
export function renderApp(address: string, { signedIn = true } = {}) {
  if (signedIn) {
    useSession.getState().signIn(session());
    server.use(http.get(api('/me'), () => HttpResponse.json(admin)));
  }
  const router = createMemoryRouter(routes, { initialEntries: [address] });
  render(<App queryClient={createQueryClient()} router={router} />);
  return { router, user: userEvent.setup() };
}
