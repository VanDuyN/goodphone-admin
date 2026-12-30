import { MutationCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/api/errors';
import { errorText } from '@/components/error-text';
import { i18n } from '@/i18n';

declare module '@tanstack/react-query' {
  interface Register {
    /** `inline`: the screen shows the failure itself, next to what caused it. */
    mutationMeta: { inline?: boolean };
  }
}

const isPassing = (error: unknown) =>
  error instanceof ApiError && (error.status === null || error.status >= 500);

export const createQueryClient = () =>
  new QueryClient({
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (!mutation.meta?.inline) toast.error(errorText(i18n.t, error));
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Say that the server cannot be reached instead of waiting for the network without a word.
        networkMode: 'always',
        retry: (failures, error) => failures < 2 && isPassing(error),
      },
      mutations: { networkMode: 'always' },
    },
  });
