import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { orderQuery } from '@/api/orders';
import type { Order } from '@/api/types';
import { OrderStatus, useStatusName } from '@/components/order-status';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { ProductImage } from '@/components/product-image';
import { ErrorState, ListSkeleton } from '@/components/states';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime, formatMoney, formatNumber, fullName } from '@/lib/format';
import { OrderActions } from './order-actions';

export function OrderPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const query = useQuery(orderQuery(id));
  const order = query.data;
  const parent = { to: '/orders', label: t('orders.title') };

  if (!order) {
    return (
      <>
        <PageHeader title={t('orders.title')} parent={parent} />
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

  return (
    <>
      <PageHeader
        parent={parent}
        title={order.code}
        aside={<OrderStatus order={order} />}
        detail={t('orders.placedAt', { time: formatDateTime(order.createdAt) })}
      />
      <OrderActions key={order.id} order={order} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Items order={order} />
          <History order={order} />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <Delivery order={order} />
          <Payment order={order} />
        </div>
      </div>
    </>
  );
}

function Items({ order }: { order: Order }) {
  const { t } = useTranslation();
  const sums = [
    [t('orders.subtotal'), order.subtotal],
    ...(order.discount > 0
      ? [
          [
            order.discountCode
              ? t('orders.discountWith', { code: order.discountCode })
              : t('orders.discount'),
            -order.discount,
          ] as const,
        ]
      : []),
    [t('orders.shippingFee'), order.shippingFee],
  ] as const;
  return (
    <Panel title={t('orders.products')} flush>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-5">{t('products.name')}</TableHead>
            <TableHead className="hidden text-right sm:table-cell">
              {t('orders.unitPrice')}
            </TableHead>
            <TableHead className="text-right">{t('orders.quantity')}</TableHead>
            <TableHead className="pr-5 text-right">{t('orders.lineTotal')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {order.items.map((item) => (
            <TableRow key={item.productId}>
              <TableCell className="pl-5">
                <div className="flex items-center gap-3">
                  <ProductImage path={item.imageUrl} />
                  <Link
                    to={`/products/${item.productId}`}
                    className="hover:text-primary hover:underline"
                  >
                    {item.name}
                  </Link>
                </div>
              </TableCell>
              <TableCell className="hidden text-right whitespace-nowrap sm:table-cell">
                {formatMoney(item.unitPrice)}
              </TableCell>
              <TableCell className="text-right">{formatNumber(item.quantity)}</TableCell>
              <TableCell className="pr-5 text-right whitespace-nowrap">
                {formatMoney(item.lineTotal)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <dl className="ml-auto grid max-w-sm grid-cols-[1fr_auto] gap-x-6 gap-y-1.5 border-t px-5 py-4 sm:border-t-0">
        {sums.map(([label, amount]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right">{formatMoney(amount)}</dd>
          </div>
        ))}
        <dt className="pt-1 text-base font-semibold">{t('orders.total')}</dt>
        <dd className="pt-1 text-right text-base font-semibold">{formatMoney(order.total)}</dd>
      </dl>
    </Panel>
  );
}

function Delivery({ order }: { order: Order }) {
  const { t } = useTranslation();
  const { street, ward, district, city } = order.shippingAddress;
  const change = order.deliveryChange;
  return (
    <Panel title={t('orders.delivery')}>
      <dl className="flex flex-col gap-3">
        <Fact label={t('orders.recipient')}>{order.recipientName}</Fact>
        <Fact label={t('orders.phone')}>
          <a href={`tel:${order.phone}`} className="text-primary hover:underline">
            {order.phone}
          </a>
        </Fact>
        <Fact label={t('orders.address')}>{[street, ward, district, city].join(', ')}</Fact>
        {order.note && <Fact label={t('orders.note')}>{order.note}</Fact>}
        <Fact label={t('orders.customer')}>
          {order.customer ? (
            <Link to={`/customers/${order.customer.id}`} className="text-primary hover:underline">
              {fullName(order.customer)}
            </Link>
          ) : order.isGuest ? (
            t('orders.guest')
          ) : (
            t('products.history.formerAccount')
          )}
        </Fact>
      </dl>
      {change && (
        <p className="mt-3 text-muted-foreground">
          {t('orders.deliveryChanged', {
            time: formatDateTime(change.at),
            by: t(`orders.by.${change.by ?? 'system'}`),
          })}
        </p>
      )}
    </Panel>
  );
}

function Payment({ order: { payment } }: { order: Order }) {
  const { t } = useTranslation();
  return (
    <Panel title={t('orders.payment')}>
      <p>{t(`orders.method.${payment.method}`)}</p>
      <p className="font-medium">{t(`orders.paymentStatus.${payment.status}`)}</p>
      {payment.reference && (
        <p className="break-all text-muted-foreground">
          {t('orders.reference', { reference: payment.reference })}
        </p>
      )}
    </Panel>
  );
}

function History({ order }: { order: Order }) {
  const { t } = useTranslation();
  const statusName = useStatusName();
  return (
    <Panel title={t('orders.history')}>
      <ol className="flex flex-col gap-3">
        {order.history.map((step) => {
          const role = step.by && t(`orders.by.${step.by}`);
          // Without a name on it, only a completion is known to be the server's own doing.
          const by = role ?? (step.status === 'completed' ? t('orders.by.system') : null);
          return (
            <li
              key={`${step.status}-${step.at}`}
              className="flex flex-wrap justify-between gap-x-6"
            >
              <div>
                <span className="font-medium">
                  {statusName({ status: step.status, cancelledBy: order.cancelledBy })}
                </span>
                {by && (
                  <span className="text-muted-foreground">
                    {' · '}
                    {step.name ? `${step.name} (${by})` : by}
                  </span>
                )}
                {step.status === 'cancelled' && order.cancelReason && <p>{order.cancelReason}</p>}
              </div>
              <time dateTime={step.at} className="text-muted-foreground">
                {formatDateTime(step.at)}
              </time>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  );
}
