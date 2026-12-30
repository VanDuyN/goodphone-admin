import { useTranslation } from 'react-i18next';
import type { OrderStatus as Status, OrderSummary, ReturnStatus } from '@/api/types';
import { cn } from '@/lib/utils';
import { Badge, type BadgeTone } from './ui/badge';

const BARS: Record<Status, number> = {
  pending: 1,
  confirmed: 2,
  shipping: 3,
  delivered: 4,
  completed: 4,
  cancelled: 0,
};
const HEIGHTS = ['h-1.5', 'h-2', 'h-3', 'h-4'];

/** How far an order has come, drawn like the reception of a phone. The words say the same. */
export function SignalMeter({ status, className }: { status: Status; className?: string }) {
  return (
    <span aria-hidden className={cn('inline-flex h-4 shrink-0 items-end gap-0.5', className)}>
      {HEIGHTS.map((height, index) => (
        <span
          key={height}
          className={cn(
            'w-1 rounded-[1px]',
            height,
            index < BARS[status] ? 'bg-primary' : 'bg-signal-off',
          )}
        />
      ))}
    </span>
  );
}

type Shown = Pick<OrderSummary, 'status' | 'cancelledBy'>;

export function useStatusName() {
  const { t } = useTranslation();
  return ({ status, cancelledBy }: Shown) => {
    if (status !== 'cancelled' || !cancelledBy) return t(`orders.status.${status}`);
    return cancelledBy === 'customer'
      ? t('orders.status.cancelledByCustomer')
      : t('orders.status.cancelledByAdmin');
  };
}

export function OrderStatus({ order }: { order: Shown }) {
  const name = useStatusName();
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <SignalMeter status={order.status} />
      <span className={order.status === 'cancelled' ? 'text-muted-foreground' : 'font-medium'}>
        {name(order)}
      </span>
    </span>
  );
}

const RETURN_TONES: Record<ReturnStatus, BadgeTone> = {
  requested: 'warning',
  accepted: 'info',
  rejected: 'neutral',
  refunded: 'neutral',
};
export function ReturnBadge({ status }: { status: ReturnStatus }) {
  const { t } = useTranslation();
  return <Badge tone={RETURN_TONES[status]}>{t(`orders.returnStatus.${status}`)}</Badge>;
}
