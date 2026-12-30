import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { acceptReturn, advanceOrder, cancelOrder, refundReturn, rejectReturn } from '@/api/orders';
import type { Order, OrderAction } from '@/api/types';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { ReturnBadge, useStatusName } from '@/components/order-status';
import { Panel } from '@/components/panel';
import { ReasonDialog } from '@/components/reason-dialog';
import { Button } from '@/components/ui/button';
import { formatDateTime, formatMoney } from '@/lib/format';
import { DeliveryDialog } from './delivery-dialog';
import { useOrderChange } from './use-order-change';

/** What an admin can do with the order now. The server says which steps those are. */
export function OrderActions({ order }: { order: Order }) {
  const { t } = useTranslation();
  const statusName = useStatusName();
  const [dialog, setDialog] = useState<OrderAction | null>(null);
  const change = useOrderChange(() => setDialog(null));

  const can = (action: OrderAction) => order.allowedActions.includes(action);
  const open = (action: OrderAction) => {
    change.reset();
    setDialog(action);
  };
  const { id, code, nextStatus } = order;
  const total = formatMoney(order.total);
  const next =
    can('advance') && nextStatus && nextStatus !== 'pending' && nextStatus !== 'cancelled'
      ? nextStatus
      : null;
  const advance = () =>
    change.mutate({
      run: () => advanceOrder(id, order.status),
      done: (moved) => t('orders.advanced', { code, status: statusName(moved) }),
    });

  const common = {
    open: true,
    onClose: () => setDialog(null),
    pending: change.isPending,
    error: change.error,
  };

  return (
    <>
      {order.return && (
        <Panel
          title={t('orders.return.title')}
          detail={t('orders.return.requestedAt', {
            time: formatDateTime(order.return.requestedAt),
          })}
          actions={<ReturnBadge status={order.return.status} />}
        >
          <dl className="flex max-w-prose flex-col gap-3">
            <div>
              <dt className="text-muted-foreground">{t('orders.return.reason')}</dt>
              <dd className="break-words whitespace-pre-line">{order.return.reason}</dd>
            </div>
            {order.return.answer && (
              <div>
                <dt className="text-muted-foreground">{t('orders.return.answer')}</dt>
                <dd className="break-words whitespace-pre-line">{order.return.answer}</dd>
              </div>
            )}
          </dl>
          <div className="mt-4 flex flex-wrap gap-2 empty:hidden">
            {can('accept_return') && (
              <Button onClick={() => open('accept_return')}>{t('orders.return.accept')}</Button>
            )}
            {can('reject_return') && (
              <Button variant="destructiveOutline" onClick={() => open('reject_return')}>
                {t('orders.return.reject')}
              </Button>
            )}
            {can('refund_return') && (
              <Button onClick={() => open('refund_return')}>{t('orders.return.refund')}</Button>
            )}
          </div>
        </Panel>
      )}

      <div className="flex flex-wrap items-center gap-2 empty:hidden">
        {next && (
          <Button
            pending={change.isPending && dialog === null}
            onClick={() => (next === 'completed' ? open('advance') : advance())}
          >
            {t(`orders.advance.${next}`)}
          </Button>
        )}
        {can('change_delivery') && (
          <Button variant="outline" onClick={() => open('change_delivery')}>
            {t('orders.editDelivery')}
          </Button>
        )}
        {can('cancel') && (
          <Button variant="destructiveOutline" onClick={() => open('cancel')}>
            {t('orders.cancel')}
          </Button>
        )}
        {change.error && dialog === null && (
          <p role="alert" className="text-destructive">
            {change.error}
          </p>
        )}
      </div>

      {dialog === 'advance' && (
        <ConfirmDialog
          {...common}
          title={t('orders.completeTitle', { code })}
          description={t('orders.completeDetail', { total })}
          confirmLabel={t('orders.advance.completed')}
          onConfirm={advance}
        />
      )}
      {dialog === 'cancel' && (
        <ReasonDialog
          {...common}
          title={t('orders.cancelTitle', { code })}
          description={
            <>
              <p>{t('orders.cancelDetail')}</p>
              {order.payment.status === 'paid' && (
                <p className="font-medium text-foreground">{t('orders.cancelPaid', { total })}</p>
              )}
            </>
          }
          label={t('orders.cancelReason')}
          confirmLabel={t('orders.cancel')}
          onConfirm={(reason) =>
            change.mutate({
              run: () => cancelOrder(id, reason),
              done: () => t('orders.cancelled', { code }),
            })
          }
        />
      )}
      {dialog === 'change_delivery' && <DeliveryDialog order={order} onClose={common.onClose} />}
      {dialog === 'accept_return' && (
        <ConfirmDialog
          {...common}
          title={t('orders.return.acceptTitle', { code })}
          description={t('orders.return.acceptDetail')}
          confirmLabel={t('orders.return.accept')}
          onConfirm={() =>
            change.mutate({
              run: () => acceptReturn(id),
              done: () => t('orders.return.accepted'),
            })
          }
        />
      )}
      {dialog === 'reject_return' && (
        <ReasonDialog
          {...common}
          title={t('orders.return.rejectTitle', { code })}
          description={t('orders.return.rejectDetail')}
          label={t('orders.return.rejectReason')}
          confirmLabel={t('orders.return.reject')}
          onConfirm={(reason) =>
            change.mutate({
              run: () => rejectReturn(id, reason),
              done: () => t('orders.return.rejected'),
            })
          }
        />
      )}
      {dialog === 'refund_return' && (
        <RefundDialog
          {...common}
          title={t('orders.return.refundTitle', { code })}
          description={t('orders.return.refundDetail', { total })}
          onConfirm={(restock) =>
            change.mutate({
              run: () => refundReturn(id, restock),
              done: () => t('orders.return.refunded'),
            })
          }
        />
      )}
    </>
  );
}

interface RefundProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  pending: boolean;
  error: string | undefined;
  onConfirm: (restock: boolean) => void;
}

/** Whether the phone can be sold again has no default: a wrong guess spoils the stock. */
function RefundDialog({ onConfirm, ...dialog }: RefundProps) {
  const { t } = useTranslation();
  const [restock, setRestock] = useState<boolean | null>(null);
  const [tried, setTried] = useState(false);
  const missing = tried && restock === null;
  return (
    <ConfirmDialog
      {...dialog}
      confirmLabel={t('orders.return.refund')}
      onConfirm={() => {
        setTried(true);
        if (restock !== null) onConfirm(restock);
      }}
    >
      <fieldset
        className="flex flex-col gap-2"
        aria-describedby={missing ? 'restock-error' : undefined}
      >
        <legend className="mb-2 font-medium">{t('orders.return.restock')}</legend>
        {[true, false].map((value) => (
          <label key={String(value)} className="flex items-center gap-2 pointer-coarse:min-h-11">
            <input
              type="radio"
              name="restock"
              className="size-4"
              checked={restock === value}
              onChange={() => setRestock(value)}
            />
            {value ? t('orders.return.restockYes') : t('orders.return.restockNo')}
          </label>
        ))}
        {missing && (
          <p id="restock-error" role="alert" className="text-destructive">
            {t('orders.return.restockMissing')}
          </p>
        )}
      </fieldset>
    </ConfirmDialog>
  );
}
