import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { Toaster } from '@/components/ui/sonner';
import { useSession, watchOtherTabs } from '@/stores/session';
import '@/i18n';
import type { createAppRouter } from './router';

interface Props {
  queryClient: QueryClient;
  router: ReturnType<typeof createAppRouter>;
}

export function App({ queryClient, router }: Props) {
  useEffect(() => watchOtherTabs(), []);
  // What one account loaded is not shown to the next.
  useEffect(
    () =>
      useSession.subscribe((state, before) => {
        if (state.user?.id !== before.user?.id) queryClient.clear();
      }),
    [queryClient],
  );
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  );
}
