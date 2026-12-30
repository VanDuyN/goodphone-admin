import { useQuery } from '@tanstack/react-query';
import { MessageSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { reviewsQuery } from '@/api/reviews';
import type { ReviewFilters } from '@/api/types';
import { FilterChips } from '@/components/filter-chips';
import { FilterSelect } from '@/components/filter-select';
import { ListView } from '@/components/list-view';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  isNarrowed,
  readBoolean,
  readInteger,
  readPage,
  readText,
  useUrlFilters,
} from '@/lib/use-url-filters';
import { ReviewItem } from './review-item';

const parse = (params: URLSearchParams): ReviewFilters => ({
  page: readPage(params),
  rating: readInteger(params, 'rating', 1, 5),
  answered: readBoolean(params, 'answered'),
  product: readText(params, 'product', 64),
});

export function ReviewsPage() {
  const { t } = useTranslation();
  const { filters, setFilters, clearFilters } = useUrlFilters(parse);
  const query = useQuery(reviewsQuery(filters));
  const { rating, answered, product } = filters;

  return (
    <>
      <PageHeader title={t('reviews.title')} />
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <FilterChips
          label={t('reviews.answered')}
          value={answered === undefined ? 'all' : answered ? 'yes' : 'no'}
          onChange={(value) =>
            setFilters({ answered: value === 'all' ? undefined : value === 'yes' })
          }
          options={[
            { value: 'all', label: t('common.all') },
            { value: 'no', label: t('reviews.unansweredOnly') },
            { value: 'yes', label: t('reviews.answeredOnly') },
          ]}
        />
        <FilterSelect
          className="w-32"
          label={t('reviews.rating')}
          allLabel={t('common.all')}
          value={rating === undefined ? undefined : String(rating)}
          onChange={(value) => setFilters({ rating: value })}
          options={[5, 4, 3, 2, 1].map((stars) => ({
            value: String(stars),
            label: t('reviews.stars', { rating: stars }),
          }))}
        />
        {product && (
          <p className="flex min-h-9 items-center gap-3">
            {t('reviews.ofProduct')}
            <Button variant="link" size="inline" onClick={() => setFilters({ product: undefined })}>
              {t('common.clearFilters')}
            </Button>
          </p>
        )}
      </div>
      <ListView
        query={query}
        filtered={isNarrowed(filters)}
        onClearFilters={clearFilters}
        onPage={(page) => setFilters({ page })}
        empty={{
          icon: MessageSquare,
          title: t('reviews.empty'),
          detail: t('reviews.emptyDetail'),
          noMatch: t('reviews.noMatch'),
        }}
      >
        {(reviews) => (
          <ul className="divide-y">
            {reviews.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))}
          </ul>
        )}
      </ListView>
    </>
  );
}
