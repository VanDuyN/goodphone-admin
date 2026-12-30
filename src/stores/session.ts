import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Session, User } from '@/api/types';

/** Why the visitor stands at the sign-in page again; the page explains it. */
export type SignOutReason = 'signedOut' | 'expired' | 'blocked' | 'notAdmin';

interface SessionState {
  user: User | null;
  /** Lasts minutes and stays in memory. */
  accessToken: string | null;
  /** Kept in localStorage so that a reload or a second tab stays signed in. */
  refreshToken: string | null;
  reason: SignOutReason | null;
  signIn: (session: Session) => void;
  signOut: (reason: SignOutReason) => void;
}

export const SESSION_KEY = 'goodphone-admin.session';

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      reason: null,
      signIn: ({ user, accessToken, refreshToken }) =>
        set({ user, accessToken, refreshToken, reason: null }),
      signOut: (reason) => set({ user: null, accessToken: null, refreshToken: null, reason }),
    }),
    {
      name: SESSION_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ user, refreshToken }) => ({ user, refreshToken }),
    },
  ),
);

/** Takes over what another tab wrote: a renewed token, a sign-out or another account. */
export function syncSession() {
  const before = useSession.getState();
  if (localStorage.getItem(SESSION_KEY) === null) {
    if (before.refreshToken) before.signOut('signedOut');
    return;
  }
  void useSession.persist.rehydrate();
  const after = useSession.getState();
  if (!after.refreshToken || after.user?.id !== before.user?.id) {
    useSession.setState({ accessToken: null });
  }
}

export function watchOtherTabs() {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SESSION_KEY || event.key === null) syncSession();
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}
