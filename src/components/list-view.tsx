import type { UseQueryResult } from '@tanstack/react-query';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Page } from '@/api/types';
import { cn } from '@/lib/utils';
import { Pagination } from './pagination';
import { EmptyState, ErrorState, ListSkeleton } from './states';
import { Button } from './ui/button';

interface Props<T> {
  query: UseQueryResult<Page<T>>;
  /** Whether the visitor narrowed the list down: "nothing matches" is not "nothing yet". */
  filtered: boolean;
  onClearFilters: () => void;
  onPage: (page: number) => void;
  empty: { icon: LucideIcon; title: string; detail: string; noMatch: string; action?: ReactNode };
  children: (items: T[]) => ReactNode;
}

/** One list with every state it can be in: loading, failed, empty, nothing matching, filled. */
export function ListView<T>({
  query,
  filtered,
  onClearFilters,
  onPage,
  empty,
  children,
}: Props<T>) {
  const { t } = useTranslation();
  const { data, error, isPlaceholderData } = query;

  let content: ReactNode;
  if (error && (!data || isPlaceholderData)) {
    content = <ErrorState error={error} onRetry={() => void query.refetch()} />;
  } else if (!data) {
    content = <ListSkeleton />;
  } else if (data.items.length > 0) {
    content = (
      <>
        {children(data.items)}
        <Pagination pagination={data.pagination} onPage={onPage} />
      </>
    );
  } else if (data.pagination.total > 0) {
    content = (
      <EmptyState
        icon={empty.icon}
        title={t('pagination.beyond')}
        action={
          <Button variant="outline" onClick={() => onPage(1)}>
            {t('pagination.first')}
          </Button>
        }
      />
    );
  } else if (filtered) {
    content = (
      <EmptyState
        icon={empty.icon}
        title={empty.noMatch}
        action={
          <Button variant="outline" onClick={onClearFilters}>
            {t('common.clearFilters')}
          </Button>
        }
      />
    );
  } else {
    content = (
      <EmptyState
        icon={empty.icon}
        title={empty.title}
        detail={empty.detail}
        action={empty.action}
      />
    );
  }

  return (
    <div
      aria-busy={isPlaceholderData}
      className={cn(
        'overflow-hidden rounded-lg border bg-card transition-opacity duration-150',
        isPlaceholderData && 'opacity-60',
      )}
    >
      {isPlaceholderData && (
        <span role="status" className="sr-only">
          {t('common.updating')}
        </span>
      )}
      {content}
    </div>
  );
}
