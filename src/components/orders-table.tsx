import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { OrderSummary } from '@/api/types';
import { OrderStatus, ReturnBadge } from '@/components/order-status';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime, formatMoney, formatNumber } from '@/lib/format';
import { LINKED_ROW, ROW_LINK, useListState } from '@/lib/list-link';

export function OrdersTable({ orders }: { orders: OrderSummary[] }) {
  const { t } = useTranslation();
  const list = useListState();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('orders.code')}</TableHead>
          <TableHead className="hidden sm:table-cell">{t('orders.recipient')}</TableHead>
          <TableHead>{t('orders.statusColumn')}</TableHead>
          <TableHead className="hidden lg:table-cell">{t('orders.payment')}</TableHead>
          <TableHead className="text-right">{t('orders.total')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id} className={LINKED_ROW}>
            <TableCell>
              <Link to={`/orders/${order.id}`} state={list} className={ROW_LINK}>
                {order.code}
              </Link>
              <div className="whitespace-nowrap text-muted-foreground">
                {formatDateTime(order.createdAt)}
              </div>
              <div className="sm:hidden">{order.recipientName}</div>
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              <div className="max-w-56 truncate">{order.recipientName}</div>
              <div className="text-muted-foreground">{order.phone}</div>
            </TableCell>
            <TableCell>
              <div className="flex flex-col items-start gap-1">
                <OrderStatus order={order} />
                {order.return && <ReturnBadge status={order.return.status} />}
              </div>
            </TableCell>
            <TableCell className="hidden lg:table-cell">
              <div>{t(`orders.paymentStatus.${order.payment.status}`)}</div>
              <div className="text-muted-foreground">
                {t(`orders.method.${order.payment.method}`)}
              </div>
            </TableCell>
            <TableCell className="text-right whitespace-nowrap">
              <div className="font-medium">{formatMoney(order.total)}</div>
              <div className="text-muted-foreground">
                {t('orders.items', { quantity: formatNumber(order.itemCount) })}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
