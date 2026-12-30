import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { syncSession, useSession } from '@/stores/session';
import { ApiError } from './errors';
import type { Session } from './types';

const origin = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/+$/, '');

/** Pictures come as a path such as `/uploads/a.webp` on the server of the API. */
export const mediaUrl = (path: string) =>
  /^(https?|blob):/.test(path) ? path : `${origin}${path}`;

const settings = { baseURL: `${origin}/api/v1`, timeout: 20_000 };
/** For signing in and renewing: carries no token and never renews one itself. */
export const publicHttp = axios.create(settings);
/** For everything else. */
export const http = axios.create(settings);

type SentConfig = InternalAxiosRequestConfig & { renewed?: boolean };

/** Turns whatever axios throws into an ApiError. */
async function toApiError(error: unknown): Promise<ApiError> {
  if (error instanceof ApiError) return error;
  if (!(error instanceof AxiosError)) return new ApiError('UNEXPECTED', null, String(error));
  const { response } = error;
  if (!response) return new ApiError('NETWORK', null, error.message);

  let body: unknown = response.data;
  // A download that fails still brings its error as JSON, wrapped in the Blob that was asked for.
  if (body instanceof Blob) {
    try {
      body = JSON.parse(await body.text());
    } catch {
      body = null;
    }
  }
  const answer = (body as { error?: Partial<ApiError> } | null)?.error;
  const seconds = Number(response.headers['retry-after']);
  return new ApiError(
    answer?.code ?? 'UNEXPECTED',
    response.status,
    answer?.message ?? error.message,
    answer?.details ?? [],
    Number.isFinite(seconds) && seconds > 0 ? seconds : null,
    (response.headers['x-request-id'] as string | undefined) ?? null,
  );
}

let renewal: Promise<string> | null = null;

/**
 * A new access token. The refresh token works once, so requests that need one at the same time
 * share a renewal, and tabs take turns where the browser has locks.
 */
function renewAccessToken() {
  renewal ??= (
    'locks' in navigator ? navigator.locks.request('goodphone-admin.renew', renew) : renew()
  ).finally(() => {
    renewal = null;
  });
  return renewal;
}

async function renew(): Promise<string> {
  // Another tab may have used the token this one remembers.
  syncSession();
  const { refreshToken } = useSession.getState();
  if (!refreshToken) throw new ApiError('UNAUTHORIZED', 401, 'Not signed in');
  try {
    const { data } = await publicHttp.post<Session>('/auth/refresh', { refreshToken });
    // Signed out while the answer was on its way: stay signed out.
    if (useSession.getState().refreshToken !== refreshToken) {
      throw new ApiError('UNAUTHORIZED', 401, 'Signed out meanwhile');
    }
    useSession.getState().signIn(data);
    return data.accessToken;
  } catch (error) {
    const failure = await toApiError(error);
    // Only an answer of the server ends the sign-in. A lost connection or a crash does not.
    if (useSession.getState().refreshToken === refreshToken) {
      if (failure.code === 'ACCOUNT_BLOCKED') useSession.getState().signOut('blocked');
      else if (failure.status === 401 || failure.status === 400) {
        useSession.getState().signOut('expired');
      }
    }
    throw failure;
  }
}

http.interceptors.request.use(async (config) => {
  const { accessToken, refreshToken } = useSession.getState();
  const token = accessToken ?? (refreshToken ? await renewAccessToken() : null);
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

http.interceptors.response.use(undefined, async (error: unknown) => {
  const failure = await toApiError(error);
  const config = error instanceof AxiosError ? (error.config as SentConfig | undefined) : undefined;
  if (failure.code === 'TOKEN_EXPIRED' && config && !config.renewed) {
    // Someone else's renewal may be done already; its token is as good as a new one.
    const { accessToken } = useSession.getState();
    const used = String(config.headers.get('Authorization') ?? '').slice('Bearer '.length);
    if (!accessToken || accessToken === used) await renewAccessToken();
    config.renewed = true;
    return http.request(config);
  }
  if (failure.code === 'UNAUTHORIZED' && useSession.getState().refreshToken) {
    useSession.getState().signOut('expired');
  }
  if (failure.code === 'ACCOUNT_BLOCKED') useSession.getState().signOut('blocked');
  throw failure;
});

publicHttp.interceptors.response.use(undefined, async (error: unknown) => {
  throw await toApiError(error);
});

const body = <T>(request: Promise<{ data: T }>) => request.then(({ data }) => data);

export const get = <T>(url: string, config?: AxiosRequestConfig) => body(http.get<T>(url, config));
export const post = <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
  body(http.post<T>(url, data, config));
export const put = <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
  body(http.put<T>(url, data, config));
export const patch = <T>(url: string, data: unknown) => body(http.patch<T>(url, data));
export const remove = (url: string) => body<unknown>(http.delete(url));

/** One part of an address. Ids come from the page's own address, so they may hold anything. */
export const segment = (value: string) => encodeURIComponent(value);
