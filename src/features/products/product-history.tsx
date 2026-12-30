import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { productHistoryQuery } from '@/api/products';
import { type ProductEvent, SPEC_FIELDS } from '@/api/types';
import { Pagination } from '@/components/pagination';
import { Panel } from '@/components/panel';
import { ErrorState, ListSkeleton } from '@/components/states';
import { formatDateTime, formatMoney, formatNumber } from '@/lib/format';

export function ProductHistory({ id }: { id: string }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useQuery(productHistoryQuery(id, page));

  return (
    <Panel title={t('products.history.title')} flush>
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <ListSkeleton rows={3} />
      ) : data.items.length === 0 ? (
        <p className="px-5 pb-5 text-muted-foreground">{t('products.history.empty')}</p>
      ) : (
        <>
          <ol className="flex flex-col divide-y border-t">
            {data.items.map((event, index) => (
              <Event key={`${event.at}-${index}`} event={event} />
            ))}
          </ol>
          <Pagination pagination={data.pagination} onPage={setPage} />
        </>
      )}
    </Panel>
  );
}

const NAMES = {
  name: 'products.name',
  brand: 'products.brand',
  price: 'products.price',
  originalPrice: 'products.originalPrice',
  stock: 'products.stock',
  isHidden: 'products.hiddenLabel',
  model: 'products.model',
  versionName: 'products.versionName',
  imageUrl: 'products.image',
} as const;
const isNamed = (field: string): field is keyof typeof NAMES => Object.hasOwn(NAMES, field);

function Event({ event }: { event: ProductEvent }) {
  const { t } = useTranslation();
  const fieldName = (field: string) => {
    if (isNamed(field)) return t(NAMES[field]);
    const spec = SPEC_FIELDS.find((name) => `specs.${name}` === field);
    return spec ? t(`products.spec.${spec}`) : field;
  };
  const shown = (field: string, value: string | number | boolean | null) => {
    if (value === null || value === '') return t('products.history.blank');
    if (typeof value === 'boolean') return value ? t('common.yes') : t('common.no');
    if (typeof value === 'number') {
      return field === 'stock' ? formatNumber(value) : formatMoney(value);
    }
    return value;
  };
  return (
    <li className="px-5 py-3">
      <p className="font-medium">{t(`products.history.${event.action}`)}</p>
      <p className="text-muted-foreground">
        {t('products.history.by', {
          time: formatDateTime(event.at),
          name: event.name ?? t('products.history.formerAccount'),
        })}
      </p>
      {event.changes.length > 0 && (
        <ul className="mt-1 flex flex-col gap-0.5">
          {event.changes.map(({ field, from, to }) => (
            <li key={field} className="break-words">
              {fieldName(field)}:{' '}
              {field === 'imageUrl' ? (
                t('products.history.replaced')
              ) : (
                <>
                  <span className="text-muted-foreground">{shown(field, from)}</span>{' '}
                  {t('products.history.becomes')} {shown(field, to)}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
