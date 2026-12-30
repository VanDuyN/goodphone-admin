import { CircleAlert, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/errors';
import { errorText } from './error-text';
import { Button } from './ui/button';
import { Skeleton } from './ui/skeleton';

export function EmptyState({
  icon: Icon,
  title,
  detail,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      {Icon && <Icon className="mb-1 size-7 text-muted-foreground" aria-hidden />}
      <p className="text-base font-medium">{title}</p>
      {detail && <p className="max-w-md text-muted-foreground">{detail}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t } = useTranslation();
  const requestId = error instanceof ApiError ? error.requestId : null;
  return (
    <div role="alert" className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <CircleAlert className="mb-1 size-7 text-destructive" aria-hidden />
      <p className="text-base font-medium">{t('errors.title')}</p>
      <p className="max-w-md text-muted-foreground">{errorText(t, error)}</p>
      {requestId && (
        <p className="text-xs text-muted-foreground">{t('errors.requestId', { id: requestId })}</p>
      )}
      {onRetry && (
        <Button variant="outline" className="mt-2" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  );
}

/** Placeholder rows as tall as the rows to come, so that the page does not jump. */
export function ListSkeleton({
  rows = 8,
  className = 'h-10',
}: {
  rows?: number;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <div role="status" className="flex flex-col gap-3 p-4">
      <span className="sr-only">{t('common.loading')}</span>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className={className} />
      ))}
    </div>
  );
}
