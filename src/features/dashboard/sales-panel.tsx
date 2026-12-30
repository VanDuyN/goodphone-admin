import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { salesQuery } from '@/api/stats';
import type { Sales } from '@/api/types';
import { DateRange } from '@/components/date-range';
import { FilterSelect } from '@/components/filter-select';
import { Panel } from '@/components/panel';
import { ErrorState, ListSkeleton } from '@/components/states';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDay, formatMoney, formatMonth, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { today } from '@/lib/vietnam-time';
import { type Period, periodRange, PERIODS } from './periods';
import { toBars } from './sales-bars';
import { SalesChart } from './sales-chart';

const LONGEST = 366;

export function SalesPanel() {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<Period | 'custom'>('thisMonth');
  const [custom, setCustom] = useState(() => periodRange('thisMonth', today()));
  const range = period === 'custom' ? custom : periodRange(period, today());
  const { data, error, refetch, isPlaceholderData } = useQuery(salesQuery(range.from, range.to));

  return (
    <Panel title={t('dashboard.sales')} detail={t('dashboard.salesNote')}>
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <FilterSelect
          className="w-44"
          label={t('dashboard.period')}
          value={period}
          onChange={(next) => {
            if (!next) return;
            // Choosing the days starts from the period on the screen.
            if (next === 'custom') setCustom(range);
            setPeriod(next);
          }}
          options={[...PERIODS, 'custom' as const].map((value) => ({
            value,
            label: t(`dashboard.periods.${value}`),
          }))}
        />
        {period === 'custom' && (
          <DateRange
            from={custom.from}
            to={custom.to}
            maxDays={LONGEST}
            invalidText={t('dashboard.rangeInvalid')}
            onChange={({ from, to }) => from && to && setCustom({ from, to })}
          />
        )}
      </div>
      {error && (!data || isPlaceholderData) ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <ListSkeleton rows={4} />
      ) : (
        <div
          aria-busy={isPlaceholderData}
          className={cn('transition-opacity duration-150', isPlaceholderData && 'opacity-60')}
        >
          <Result sales={data} />
        </div>
      )}
    </Panel>
  );
}

function Result({ sales }: { sales: Sales }) {
  const { t } = useTranslation();
  const [asTable, setAsTable] = useState(false);
  if (sales.orders === 0) {
    return <p className="text-muted-foreground">{t('dashboard.noSales')}</p>;
  }
  const { bars, byMonth } = toBars(sales.days);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base font-medium">
          {t('dashboard.rangeTotal', {
            revenue: formatMoney(sales.revenue),
            orders: formatNumber(sales.orders),
          })}
        </p>
        <Button variant="outline" size="sm" onClick={() => setAsTable(!asTable)}>
          {asTable ? t('dashboard.asChart') : t('dashboard.asTable')}
        </Button>
      </div>
      {asTable ? (
        <div className="max-h-80 overflow-y-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{byMonth ? t('dashboard.monthColumn') : t('dashboard.day')}</TableHead>
                <TableHead className="text-right">{t('dashboard.orders')}</TableHead>
                <TableHead className="text-right">{t('dashboard.revenue')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bars.map(({ key, orders, revenue }) => (
                <TableRow key={key}>
                  <TableCell>{byMonth ? formatMonth(key) : formatDay(key)}</TableCell>
                  <TableCell className="text-right">{formatNumber(orders)}</TableCell>
                  <TableCell className="text-right">{formatMoney(revenue)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <SalesChart
          bars={bars}
          byMonth={byMonth}
          label={t('dashboard.chart', { from: formatDay(sales.from), to: formatDay(sales.to) })}
        />
      )}
      <div>
        <h3 className="font-semibold">{t('dashboard.top')}</h3>
        <p className="mb-2 text-muted-foreground">{t('dashboard.topNote')}</p>
        <ol className="divide-y">
          {sales.topProducts.map(({ productId, name, quantity, amount }) => (
            <li key={productId} className="flex flex-wrap items-baseline gap-x-4 py-2">
              <Link to={`/products/${productId}`} className="min-w-0 flex-1 hover:underline">
                {name}
              </Link>
              <span className="text-muted-foreground">
                {t('dashboard.sold', { quantity: formatNumber(quantity) })}
              </span>
              <span className="w-32 text-right">{formatMoney(amount)}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
