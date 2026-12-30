import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { reviewsQuery } from '@/api/reviews';
import { statsQuery } from '@/api/stats';
import type { Stats } from '@/api/types';
import { SignalMeter } from '@/components/order-status';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { ProductImage } from '@/components/product-image';
import { ErrorState, ListSkeleton } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { formatMoney, formatNumber } from '@/lib/format';
import { SalesPanel } from './sales-panel';

export function DashboardPage() {
  const { t } = useTranslation();
  const { data: stats, error, refetch } = useQuery(statsQuery());
  const waiting = (part: (stats: Stats) => React.ReactNode) =>
    stats ? (
      part(stats)
    ) : error ? (
      <ErrorState error={error} onRetry={() => void refetch()} />
    ) : (
      <ListSkeleton rows={3} />
    );

  return (
    <>
      <PageHeader
        title={t('shell.dashboard')}
        detail={
          stats && (
            <span className="flex flex-wrap gap-x-6">
              <span>
                {t('dashboard.today')}: {formatMoney(stats.revenueToday)}
              </span>
              <span>
                {t('dashboard.month')}: {formatMoney(stats.revenueMonth)}
              </span>
            </span>
          )
        }
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel title={t('dashboard.queue')} flush>
            {waiting((loaded) => (
              <Queue stats={loaded} />
            ))}
          </Panel>
          <SalesPanel />
        </div>
        <Panel title={t('dashboard.lowStock')} detail={t('dashboard.lowStockDetail')} flush>
          {waiting((loaded) => (
            <LowStock stats={loaded} />
          ))}
        </Panel>
      </div>
    </>
  );
}

function Queue({ stats }: { stats: Stats }) {
  const { t } = useTranslation();
  // Only the total is of interest here. Without it the other rows are still right.
  const unanswered = useQuery(reviewsQuery({ page: 1, limit: 1, answered: false }));
  const { ordersByStatus, openReturns } = stats;
  const work = [
    { key: 'pending', count: ordersByStatus.pending, to: '/orders?status=pending' },
    { key: 'confirmed', count: ordersByStatus.confirmed, to: '/orders?status=confirmed' },
    { key: 'shipping', count: ordersByStatus.shipping, to: '/orders?status=shipping' },
    {
      key: 'returnRequested',
      count: openReturns.requested,
      to: '/orders?returnStatus=requested',
    },
    { key: 'returnAccepted', count: openReturns.accepted, to: '/orders?returnStatus=accepted' },
    {
      key: 'unanswered',
      count: unanswered.data?.pagination.total ?? 0,
      to: '/reviews?answered=false',
    },
  ] as const;
  const open = work.filter(({ count }) => count > 0);

  if (open.length === 0) {
    // "Nothing is waiting" is only true once the reviews are counted too.
    if (unanswered.error && !unanswered.data) {
      return <ErrorState error={unanswered.error} onRetry={() => void unanswered.refetch()} />;
    }
    if (!unanswered.data) return <ListSkeleton rows={3} />;
    return <p className="px-5 pb-5 text-muted-foreground">{t('dashboard.queueEmpty')}</p>;
  }
  return (
    <ul className="divide-y border-t">
      {open.map(({ key, count, to }) => (
        <li key={key}>
          <Link to={to} className="flex min-h-12 items-center gap-3 px-5 py-2 hover:bg-muted/50">
            <span className="w-6">
              {(key === 'pending' || key === 'confirmed' || key === 'shipping') && (
                <SignalMeter status={key} />
              )}
            </span>
            <span className="flex-1">{t(`dashboard.${key}`)}</span>
            <span className="text-base font-semibold">{formatNumber(count)}</span>
            <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function LowStock({ stats }: { stats: Stats }) {
  const { t } = useTranslation();
  if (stats.lowStock.length === 0) {
    return <p className="px-5 pb-5 text-muted-foreground">{t('dashboard.lowStockEmpty')}</p>;
  }
  return (
    <>
      <ul className="divide-y border-t">
        {stats.lowStock.map((product) => (
          <li key={product.id}>
            <Link
              to={`/products/${product.id}`}
              className="flex items-center gap-3 px-5 py-2 hover:bg-muted/50"
            >
              <ProductImage path={product.imageUrl} />
              <span className="min-w-0 flex-1">{product.name}</span>
              <Badge tone={product.stock === 0 ? 'danger' : 'warning'}>
                {product.stock === 0
                  ? t('products.outOfStock')
                  : t('dashboard.left', { stock: formatNumber(product.stock) })}
              </Badge>
            </Link>
          </li>
        ))}
      </ul>
      {stats.lowStockTotal > stats.lowStock.length && (
        <p className="border-t px-5 py-3">
          <Link
            to="/products?maxStock=5&sort=stock_asc&isHidden=false"
            className="font-medium text-primary hover:underline"
          >
            {t('dashboard.lowStockAll', { total: formatNumber(stats.lowStockTotal) })}
          </Link>
        </p>
      )}
    </>
  );
}
