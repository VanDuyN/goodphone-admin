import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Pagination as PageInfo } from '@/api/types';
import { formatNumber } from '@/lib/format';
import { Button } from './ui/button';

interface Props {
  pagination: PageInfo;
  onPage: (page: number) => void;
}

export function Pagination({ pagination: { page, limit, total, totalPages }, onPage }: Props) {
  const { t } = useTranslation();
  if (total === 0) return null;
  const first = (page - 1) * limit + 1;
  return (
    <nav
      aria-label={t('pagination.label')}
      className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3"
    >
      <p className="text-muted-foreground">
        {t('pagination.range', {
          from: formatNumber(first),
          to: formatNumber(Math.min(page * limit, total)),
          total: formatNumber(total),
        })}
      </p>
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label={t('pagination.previous')}
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
          >
            <ChevronLeft aria-hidden />
          </Button>
          <span aria-current="page" className="px-1">
            {t('pagination.page', { page: formatNumber(page), pages: formatNumber(totalPages) })}
          </span>
          <Button
            variant="outline"
            size="icon"
            aria-label={t('pagination.next')}
            disabled={page >= totalPages}
            onClick={() => onPage(page + 1)}
          >
            <ChevronRight aria-hidden />
          </Button>
        </div>
      )}
    </nav>
  );
}
