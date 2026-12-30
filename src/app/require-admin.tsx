import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { meQuery } from '@/api/auth';
import { ErrorState } from '@/components/states';
import { useSession } from '@/stores/session';
import { Booting } from './fallbacks';

/**
 * Lets admins through. The role comes from the server, not from what the browser remembers; the
 * server checks it again at every request, so this only decides what to show.
 */
export function RequireAdmin() {
  const location = useLocation();
  const userId = useSession((state) => state.user?.id);
  const signedIn = useSession((state) => state.refreshToken !== null);
  const signOut = useSession((state) => state.signOut);
  const me = useQuery({ ...meQuery(), enabled: signedIn });
  const refused = me.data !== undefined && me.data.role !== 'admin';

  useEffect(() => {
    if (signedIn && refused) signOut('notAdmin');
  }, [signedIn, refused, signOut]);

  if (!signedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (me.data && !refused) {
    return (
      <Fragment key={userId}>
        <Outlet />
      </Fragment>
    );
  }
  if (me.error) {
    return (
      <main className="grid min-h-dvh place-items-center">
        <ErrorState error={me.error} onRetry={() => void me.refetch()} />
      </main>
    );
  }
  return <Booting />;
}
