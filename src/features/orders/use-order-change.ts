import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { hasCode } from '@/api/errors';
import type { Order } from '@/api/types';
import { errorText } from '@/components/error-text';

const isStale = (error: unknown) =>
  hasCode(error, 'INVALID_STATUS_CHANGE', 'RETURN_NOT_POSSIBLE', 'NOT_FOUND');

interface Change {
  run: () => Promise<Order>;
  done: (order: Order) => string;
}

/**
 * Every change of an order works the same way: the answer is the whole order, and lists, stock,
 * sales and customer totals may be different afterwards. When someone else was quicker the order is
 * loaded again, and there is nothing left to try again in the dialog.
 */
export function useOrderChange(onSettled: () => void) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all(
      ['orders', 'stats', 'products', 'customers'].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );

  const mutation = useMutation({
    meta: { inline: true },
    mutationFn: (change: Change) => change.run(),
    onSuccess: async (order, change) => {
      const queryKey = ['orders', 'detail', order.id];
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, order);
      toast.success(change.done(order));
      onSettled();
      void refresh();
    },
    onError: (error) => {
      if (!isStale(error)) return;
      toast.error(errorText(t, error));
      onSettled();
      void refresh();
    },
  });

  return {
    mutate: mutation.mutate,
    reset: mutation.reset,
    isPending: mutation.isPending,
    /** What to show on the screen; a stale order was already announced. */
    error: mutation.error && !isStale(mutation.error) ? errorText(t, mutation.error) : undefined,
  };
}
