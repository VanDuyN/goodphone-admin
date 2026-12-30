import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { customerQuery, setBlocked } from '@/api/customers';
import { ordersQuery } from '@/api/orders';
import type { Customer } from '@/api/types';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { errorText } from '@/components/error-text';
import { OrdersTable } from '@/components/orders-table';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { ErrorState, ListSkeleton } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, formatMoney, formatNumber, fullName } from '@/lib/format';

export function CustomerPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const query = useQuery(customerQuery(id));
  const customer = query.data;
  const parent = { to: '/customers', label: t('customers.title') };

  if (!customer) {
    return (
      <>
        <PageHeader title={t('customers.title')} parent={parent} />
        <div className="rounded-lg border bg-card">
          {query.error ? (
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          ) : (
            <ListSkeleton />
          )}
        </div>
      </>
    );
  }

  const facts = [
    ['Email', customer.email],
    [t('orders.phone'), customer.phone],
    [t('customers.joined'), formatDate(customer.createdAt)],
    [t('customers.orders'), formatNumber(customer.orderCount)],
    [t('customers.spent'), formatMoney(customer.totalSpent)],
  ] as const;
  return (
    <>
      <PageHeader
        title={fullName(customer)}
        parent={parent}
        aside={
          customer.isBlocked ? (
            <Badge tone="danger">{t('customers.blocked')}</Badge>
          ) : (
            <Badge tone="success">{t('customers.active')}</Badge>
          )
        }
        actions={<BlockButton key={customer.id} customer={customer} />}
      />
      <dl className="flex flex-wrap gap-x-10 gap-y-4 rounded-lg border bg-card px-5 py-4">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <RecentOrders customerId={customer.id} />
    </>
  );
}

function RecentOrders({ customerId }: { customerId: string }) {
  const { t } = useTranslation();
  const { data, error, refetch } = useQuery(
    ordersQuery({ page: 1, limit: 5, customer: customerId }),
  );
  return (
    <Panel
      title={t('customers.recentOrders')}
      flush
      actions={
        data &&
        data.pagination.total > data.items.length && (
          <Button asChild variant="link" size="inline">
            <Link to={`/orders?customer=${customerId}`}>{t('customers.allOrders')}</Link>
          </Button>
        )
      }
    >
      {!data ? (
        error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <ListSkeleton rows={3} />
        )
      ) : data.items.length === 0 ? (
        <p className="px-5 pb-5 text-muted-foreground">{t('customers.noOrders')}</p>
      ) : (
        <OrdersTable orders={data.items} />
      )}
    </Panel>
  );
}

function BlockButton({ customer }: { customer: Customer }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState(false);
  const change = useMutation({
    meta: { inline: true },
    mutationFn: (blocked: boolean) => setBlocked(customer.id, blocked),
    onSuccess: (changed) => {
      queryClient.setQueryData(['customers', 'detail', customer.id], changed);
      toast.success(t(changed.isBlocked ? 'customers.nowBlocked' : 'customers.nowUnblocked'));
      setAsking(false);
      void queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    // Unblocking has no dialog that could show what went wrong.
    onError: (error, blocked) => {
      if (!blocked) toast.error(errorText(t, error));
    },
  });

  if (customer.isBlocked) {
    return (
      <Button variant="outline" pending={change.isPending} onClick={() => change.mutate(false)}>
        {t('customers.unblock')}
      </Button>
    );
  }
  return (
    <>
      <Button
        variant="destructiveOutline"
        onClick={() => {
          change.reset();
          setAsking(true);
        }}
      >
        {t('customers.block')}
      </Button>
      <ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        title={t('customers.blockTitle', { name: fullName(customer) })}
        description={t('customers.blockDetail')}
        confirmLabel={t('customers.block')}
        destructive
        pending={change.isPending}
        error={change.error ? errorText(t, change.error) : undefined}
        onConfirm={() => change.mutate(true)}
      />
    </>
  );
}
