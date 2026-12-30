import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, TicketPercent } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { discountsQuery, updateDiscount } from '@/api/discounts';
import type { Discount, DiscountFilters } from '@/api/types';
import { FilterChips } from '@/components/filter-chips';
import { ListView } from '@/components/list-view';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDay, formatMoney, formatNumber } from '@/lib/format';
import { readBoolean, readPage, useUrlFilters } from '@/lib/use-url-filters';
import { today } from '@/lib/vietnam-time';
import { DiscountDialog } from './discount-dialog';
import { discountState } from './discount-state';

const parse = (params: URLSearchParams): DiscountFilters => ({
  page: readPage(params),
  isActive: readBoolean(params, 'isActive'),
});

export function DiscountsPage() {
  const { t } = useTranslation();
  const { filters, setFilters, clearFilters } = useUrlFilters(parse);
  const query = useQuery(discountsQuery(filters));
  const [editing, setEditing] = useState<Discount | 'new' | null>(null);
  const { isActive } = filters;

  return (
    <>
      <PageHeader
        title={t('discounts.title')}
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus aria-hidden />
            {t('discounts.add')}
          </Button>
        }
      />
      <FilterChips
        label={t('discounts.state')}
        value={isActive === undefined ? 'all' : isActive ? 'on' : 'off'}
        onChange={(value) => setFilters({ isActive: value === 'all' ? undefined : value === 'on' })}
        options={[
          { value: 'all', label: t('common.all') },
          { value: 'on', label: t('discounts.filterActive') },
          { value: 'off', label: t('discounts.filterOff') },
        ]}
      />
      <ListView
        query={query}
        filtered={isActive !== undefined}
        onClearFilters={clearFilters}
        onPage={(page) => setFilters({ page })}
        empty={{
          icon: TicketPercent,
          title: t('discounts.empty'),
          detail: t('discounts.emptyDetail'),
          noMatch: t('discounts.noMatch'),
        }}
      >
        {(discounts) => <DiscountsTable discounts={discounts} onEdit={setEditing} />}
      </ListView>
      {editing && (
        <DiscountDialog
          discount={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

const TONES = {
  active: 'success',
  off: 'neutral',
  upcoming: 'info',
  ended: 'neutral',
  usedUp: 'warning',
} as const;

function DiscountsTable({
  discounts,
  onEdit,
}: {
  discounts: Discount[];
  onEdit: (discount: Discount) => void;
}) {
  const { t } = useTranslation();
  const day = today();
  const period = ({ startsOn, endsOn }: Discount) => {
    if (startsOn && endsOn) {
      return t('discounts.between', { from: formatDay(startsOn), to: formatDay(endsOn) });
    }
    if (startsOn) return t('discounts.since', { from: formatDay(startsOn) });
    if (endsOn) return t('discounts.until', { to: formatDay(endsOn) });
    return t('discounts.always');
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('discounts.code')}</TableHead>
          <TableHead className="hidden lg:table-cell">{t('discounts.conditions')}</TableHead>
          <TableHead className="hidden lg:table-cell">{t('discounts.period')}</TableHead>
          <TableHead className="hidden text-right sm:table-cell">{t('discounts.used')}</TableHead>
          <TableHead>{t('discounts.state')}</TableHead>
          <TableHead>
            <span className="sr-only">{t('common.edit')}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {discounts.map((discount) => {
          const state = discountState(discount, day);
          return (
            <TableRow key={discount.code}>
              <TableCell>
                <div className="font-medium">{discount.code}</div>
                <div>
                  {discount.kind === 'percent'
                    ? `${formatNumber(discount.value)}%`
                    : formatMoney(discount.value)}
                  {discount.maxAmount !== null && (
                    <span className="text-muted-foreground">
                      {', '}
                      {t('discounts.upTo', { amount: formatMoney(discount.maxAmount) })}
                    </span>
                  )}
                </div>
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                {discount.minSubtotal > 0
                  ? t('discounts.fromSubtotal', { amount: formatMoney(discount.minSubtotal) })
                  : t('discounts.anySubtotal')}
                {discount.oncePerCustomer && `, ${t('discounts.onceShort')}`}
              </TableCell>
              <TableCell className="hidden lg:table-cell">{period(discount)}</TableCell>
              <TableCell className="hidden text-right sm:table-cell">
                {discount.maxUses === null
                  ? formatNumber(discount.timesUsed)
                  : t('discounts.usedOf', {
                      used: formatNumber(discount.timesUsed),
                      max: formatNumber(discount.maxUses),
                    })}
              </TableCell>
              <TableCell>
                <Badge tone={TONES[state]}>{t(`discounts.states.${state}`)}</Badge>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap justify-end gap-1">
                  <ActiveToggle discount={discount} />
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={t('discounts.editNamed', { code: discount.code })}
                    onClick={() => onEdit(discount)}
                  >
                    <Pencil aria-hidden />
                    {t('common.edit')}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function ActiveToggle({ discount: { code, isActive } }: { discount: Discount }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: () => updateDiscount(code, { isActive: !isActive }),
    onSuccess: (changed) => {
      toast.success(t(changed.isActive ? 'discounts.turnedOn' : 'discounts.turnedOff', { code }));
      return queryClient.invalidateQueries({ queryKey: ['discounts'] });
    },
  });
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={t(isActive ? 'discounts.turnOffNamed' : 'discounts.turnOnNamed', { code })}
      pending={toggle.isPending}
      onClick={() => toggle.mutate()}
    >
      {t(isActive ? 'discounts.turnOff' : 'discounts.turnOn')}
    </Button>
  );
}
