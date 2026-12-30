import { queryOptions } from '@tanstack/react-query';
import { useSession } from '@/stores/session';
import { get, publicHttp } from './client';
import type { Session, User } from './types';

/** Signs in. An account that is not an admin's is signed out again at once. */
export async function signIn(credentials: { email: string; password: string }) {
  const { data } = await publicHttp.post<Session>('/auth/login', credentials);
  if (data.user.role !== 'admin') {
    endOnServer(data.refreshToken);
    useSession.getState().signOut('notAdmin');
    return;
  }
  useSession.getState().signIn(data);
}

export function signOut() {
  const { refreshToken, signOut: forget } = useSession.getState();
  forget('signedOut');
  if (refreshToken) endOnServer(refreshToken);
}

/** Best effort: the visitor is signed out here whether or not the server hears of it. */
function endOnServer(refreshToken: string) {
  publicHttp.post('/auth/logout', { refreshToken }).catch(() => undefined);
}

export const meQuery = () =>
  queryOptions({
    queryKey: ['me'],
    queryFn: () => get<User>('/me'),
    staleTime: 5 * 60_000,
  });
