import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { customersQuery } from '@/api/customers';
import { type Customer, CUSTOMER_SORTS, type CustomerFilters } from '@/api/types';
import { FilterSelect } from '@/components/filter-select';
import { ListView } from '@/components/list-view';
import { PageHeader } from '@/components/page-header';
import { SearchInput } from '@/components/search-input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate, formatMoney, formatNumber, fullName } from '@/lib/format';
import { LINKED_ROW, ROW_LINK, useListState } from '@/lib/list-link';
import {
  isNarrowed,
  readBoolean,
  readOption,
  readPage,
  readText,
  useUrlFilters,
} from '@/lib/use-url-filters';

const parse = (params: URLSearchParams): CustomerFilters => ({
  page: readPage(params),
  q: readText(params, 'q', 100),
  isBlocked: readBoolean(params, 'isBlocked'),
  sort: readOption(params, 'sort', CUSTOMER_SORTS),
});

export function CustomersPage() {
  const { t } = useTranslation();
  const { filters, setFilters, clearFilters } = useUrlFilters(parse);
  const query = useQuery(customersQuery(filters));

  return (
    <>
      <PageHeader title={t('customers.title')} />
      <div className="flex flex-wrap items-end gap-3">
        <SearchInput
          className="w-full sm:w-80"
          value={filters.q ?? ''}
          onSearch={(q) => setFilters({ q })}
          label={t('customers.search')}
          maxLength={100}
        />
        <FilterSelect
          className="w-44"
          label={t('customers.state')}
          allLabel={t('common.all')}
          value={
            filters.isBlocked === undefined ? undefined : filters.isBlocked ? 'blocked' : 'active'
          }
          onChange={(value) => setFilters({ isBlocked: value && value === 'blocked' })}
          options={[
            { value: 'active', label: t('customers.active') },
            { value: 'blocked', label: t('customers.blocked') },
          ]}
        />
        <FilterSelect
          className="w-44"
          label={t('common.sort')}
          value={filters.sort ?? 'newest'}
          onChange={(sort) => setFilters({ sort: sort === 'newest' ? undefined : sort })}
          options={CUSTOMER_SORTS.map((value) => ({ value, label: t(`customers.sorts.${value}`) }))}
        />
      </div>
      <ListView
        query={query}
        filtered={isNarrowed(filters)}
        onClearFilters={clearFilters}
        onPage={(page) => setFilters({ page })}
        empty={{
          icon: Users,
          title: t('customers.empty'),
          detail: t('customers.emptyDetail'),
          noMatch: t('customers.noMatch'),
        }}
      >
        {(customers) => <CustomersTable customers={customers} />}
      </ListView>
    </>
  );
}

function CustomersTable({ customers }: { customers: Customer[] }) {
  const { t } = useTranslation();
  const list = useListState();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('customers.name')}</TableHead>
          <TableHead className="hidden sm:table-cell">{t('customers.contact')}</TableHead>
          <TableHead className="hidden lg:table-cell">{t('customers.joined')}</TableHead>
          <TableHead className="text-right">{t('customers.orders')}</TableHead>
          <TableHead className="text-right">{t('customers.spent')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((customer) => (
          <TableRow key={customer.id} className={LINKED_ROW}>
            <TableCell>
              <Link to={`/customers/${customer.id}`} state={list} className={ROW_LINK}>
                {fullName(customer)}
              </Link>
              {customer.isBlocked && (
                <Badge tone="danger" className="ml-2">
                  {t('customers.blocked')}
                </Badge>
              )}
              <div className="text-muted-foreground sm:hidden">{customer.phone}</div>
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              <div className="max-w-64 truncate">{customer.email}</div>
              <div className="text-muted-foreground">{customer.phone}</div>
            </TableCell>
            <TableCell className="hidden lg:table-cell">{formatDate(customer.createdAt)}</TableCell>
            <TableCell className="text-right">{formatNumber(customer.orderCount)}</TableCell>
            <TableCell className="text-right whitespace-nowrap">
              {formatMoney(customer.totalSpent)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
