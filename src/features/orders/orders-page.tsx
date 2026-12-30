import { useMutation, useQuery } from '@tanstack/react-query';
import { Download, Package } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { exportOrders, ordersQuery } from '@/api/orders';
import {
  ORDER_SORTS,
  ORDER_STATUSES,
  type OrderFilters,
  type OrderSummary,
  RETURN_STATUSES,
} from '@/api/types';
import { DateRange } from '@/components/date-range';
import { FilterChips } from '@/components/filter-chips';
import { FilterSelect } from '@/components/filter-select';
import { ListView } from '@/components/list-view';
import { OrdersTable } from '@/components/orders-table';
import { PageHeader } from '@/components/page-header';
import { SearchInput } from '@/components/search-input';
import { Button } from '@/components/ui/button';
import { saveFile } from '@/lib/save-file';
import { isNarrowed, useUrlFilters } from '@/lib/use-url-filters';
import { today } from '@/lib/vietnam-time';
import { parseOrderFilters } from './order-filters';

export function OrdersPage() {
  const { t } = useTranslation();
  const { filters, setFilters, clearFilters } = useUrlFilters(parseOrderFilters);
  const query = useQuery(ordersQuery(filters));
  const download = useMutation({
    mutationFn: exportOrders,
    onSuccess: (file) => {
      saveFile(file, `goodphone-don-hang-${today()}.csv`);
      toast.success(t('orders.exported'));
    },
  });
  const filtered = isNarrowed(filters);

  return (
    <>
      <PageHeader
        title={t('orders.title')}
        actions={
          <Button
            variant="outline"
            pending={download.isPending}
            onClick={() => download.mutate(filters)}
          >
            {!download.isPending && <Download aria-hidden />}
            {download.isPending ? t('orders.exporting') : t('orders.export')}
          </Button>
        }
      />
      <Filters filters={filters} onChange={setFilters} />
      <ListView
        query={query}
        filtered={filtered}
        onClearFilters={clearFilters}
        onPage={(page) => setFilters({ page })}
        empty={{
          icon: Package,
          title: t('orders.empty'),
          detail: t('orders.emptyDetail'),
          noMatch: t('orders.noMatch'),
        }}
      >
        {(orders: OrderSummary[]) => <OrdersTable orders={orders} />}
      </ListView>
    </>
  );
}

interface FiltersProps {
  filters: OrderFilters;
  onChange: (patch: Partial<Record<keyof OrderFilters, string | undefined>>) => void;
}

const STAGES = ['all', 'active', ...ORDER_STATUSES] as const;

function Filters({ filters, onChange }: FiltersProps) {
  const { t } = useTranslation();
  const { customer } = filters;
  const oneCustomer = customer && customer !== 'registered' && customer !== 'guest';
  // The groups "completed" and "cancelled" hold the same orders as the statuses of those names.
  const stage = filters.status ?? filters.group ?? 'all';

  return (
    <div className="flex flex-col gap-4">
      <FilterChips
        label={t('orders.statusColumn')}
        value={stage}
        onChange={(next) =>
          onChange({
            status: next === 'all' || next === 'active' ? undefined : next,
            group: next === 'active' ? 'active' : undefined,
          })
        }
        options={STAGES.map((value) => ({
          value,
          label:
            value === 'all'
              ? t('common.all')
              : value === 'active'
                ? t('orders.group.active')
                : t(`orders.status.${value}`),
        }))}
      />
      <div className="flex flex-wrap items-end gap-3">
        <SearchInput
          className="w-full sm:w-80"
          value={filters.q ?? ''}
          onSearch={(q) => onChange({ q })}
          label={t('orders.search')}
          maxLength={100}
        />
        <DateRange
          from={filters.from}
          to={filters.to}
          onChange={onChange}
          invalidText={t('orders.rangeInvalid')}
        />
        <FilterSelect
          className="w-48"
          label={t('orders.returnFilter')}
          allLabel={t('common.all')}
          value={filters.returnStatus}
          onChange={(returnStatus) => onChange({ returnStatus })}
          options={RETURN_STATUSES.map((value) => ({
            value,
            label: t(`orders.returnStatus.${value}`),
          }))}
        />
        <FilterSelect
          className="w-48"
          label={t('orders.customerFilter')}
          allLabel={t('common.all')}
          value={customer}
          onChange={(value) => onChange({ customer: value })}
          options={[
            { value: 'registered', label: t('orders.customerRegistered') },
            { value: 'guest', label: t('orders.guest') },
            ...(oneCustomer ? [{ value: customer, label: t('orders.ofCustomer') }] : []),
          ]}
        />
        <FilterSelect
          className="w-44"
          label={t('common.sort')}
          value={filters.sort ?? 'newest'}
          onChange={(sort) => onChange({ sort: sort === 'newest' ? undefined : sort })}
          options={ORDER_SORTS.map((value) => ({ value, label: t(`orders.sorts.${value}`) }))}
        />
      </div>
    </div>
  );
}
