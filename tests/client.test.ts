import { describe, expect, it } from 'vitest';
import { get, post } from '@/api/client';
import { SESSION_KEY, useSession } from '@/stores/session';
import { session } from './support/data';
import { api, failure, http, HttpResponse, server } from './support/server';

/** A server that takes only the newest access token and each refresh token once. */
function tokenServer() {
  const seen = { renewals: 0, served: 0 };
  server.use(
    http.get(api('/thing'), ({ request }) => {
      if (request.headers.get('Authorization') !== `Bearer access-${seen.renewals + 1}`) {
        return failure(401, 'TOKEN_EXPIRED');
      }
      seen.served += 1;
      return HttpResponse.json({ ok: true });
    }),
    http.post(api('/auth/refresh'), async ({ request }) => {
      const { refreshToken } = (await request.json()) as { refreshToken: string };
      if (refreshToken !== `refresh-${seen.renewals + 1}`) return failure(401, 'UNAUTHORIZED');
      seen.renewals += 1;
      return HttpResponse.json(session(seen.renewals + 1));
    }),
  );
  return seen;
}

describe('token renewal', () => {
  it('renews an expired token and repeats the request', async () => {
    const seen = tokenServer();
    useSession.getState().signIn({ ...session(), accessToken: 'stale' });
    await expect(get('/thing')).resolves.toEqual({ ok: true });
    expect(seen).toEqual({ renewals: 1, served: 1 });
    expect(useSession.getState()).toMatchObject({
      accessToken: 'access-2',
      refreshToken: 'refresh-2',
    });
  });

  it('renews once for requests that fail together', async () => {
    const seen = tokenServer();
    useSession.getState().signIn({ ...session(), accessToken: 'stale' });
    await Promise.all([get('/thing'), get('/thing'), get('/thing')]);
    expect(seen).toEqual({ renewals: 1, served: 3 });
  });

  it('gets a token before the first request after a reload', async () => {
    const seen = tokenServer();
    useSession.setState({ refreshToken: 'refresh-1', accessToken: null });
    await get('/thing');
    expect(seen).toEqual({ renewals: 1, served: 1 });
  });

  it('gives up after one renewal instead of looping', async () => {
    let calls = 0;
    server.use(
      http.get(api('/thing'), () => {
        calls += 1;
        return failure(401, 'TOKEN_EXPIRED');
      }),
      http.post(api('/auth/refresh'), () => HttpResponse.json(session(2))),
    );
    useSession.getState().signIn(session());
    await expect(get('/thing')).rejects.toMatchObject({ code: 'TOKEN_EXPIRED' });
    expect(calls).toBe(2);
  });

  it('signs out when the refresh token is refused', async () => {
    server.use(
      http.get(api('/thing'), () => failure(401, 'TOKEN_EXPIRED')),
      http.post(api('/auth/refresh'), () => failure(401, 'UNAUTHORIZED')),
    );
    useSession.getState().signIn(session());
    await expect(get('/thing')).rejects.toMatchObject({ status: 401 });
    expect(useSession.getState()).toMatchObject({ refreshToken: null, reason: 'expired' });
  });

  it('stays signed in when the renewal fails for want of a connection', async () => {
    server.use(
      http.get(api('/thing'), () => failure(401, 'TOKEN_EXPIRED')),
      http.post(api('/auth/refresh'), () => HttpResponse.error()),
    );
    useSession.getState().signIn(session());
    await expect(get('/thing')).rejects.toMatchObject({ code: 'NETWORK' });
    expect(useSession.getState().refreshToken).toBe('refresh-1');
  });
});

describe('errors', () => {
  it('carries the code and the fields of the API', async () => {
    server.use(
      http.post(api('/thing'), () =>
        failure(400, 'VALIDATION_ERROR', [{ field: 'name', message: 'too long' }]),
      ),
    );
    await expect(post('/thing', {})).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      status: 400,
      details: [{ field: 'name', message: 'too long' }],
    });
  });

  it('reads the code of a download that failed', async () => {
    server.use(http.get(api('/file'), () => failure(400, 'EXPORT_TOO_LARGE')));
    await expect(get('/file', { responseType: 'blob' })).rejects.toMatchObject({
      code: 'EXPORT_TOO_LARGE',
    });
  });

  it('signs a blocked admin out', async () => {
    server.use(http.get(api('/thing'), () => failure(403, 'ACCOUNT_BLOCKED')));
    useSession.getState().signIn(session());
    await expect(get('/thing')).rejects.toMatchObject({ code: 'ACCOUNT_BLOCKED' });
    expect(useSession.getState().reason).toBe('blocked');
  });
});

it('never writes the access token to localStorage', () => {
  useSession.getState().signIn(session());
  const stored = localStorage.getItem(SESSION_KEY) ?? '';
  expect(stored).toContain('refresh-1');
  expect(stored).not.toContain('access-1');
});
