import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { EmptyState } from '@/components/states';
import { Button } from '@/components/ui/button';

export function Booting() {
  const { t } = useTranslation();
  return (
    <div role="status" className="grid min-h-dvh place-items-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <img src="/logo.webp" alt="" className="size-14" />
        {t('shell.checking')}
      </div>
    </div>
  );
}

export function NotFound() {
  const { t } = useTranslation();
  return (
    <EmptyState
      title={t('errors.notFoundTitle')}
      detail={t('errors.notFoundDetail')}
      action={
        <Button asChild variant="outline">
          <Link to="/">{t('errors.toDashboard')}</Link>
        </Button>
      }
    />
  );
}

/** A screen that broke while drawing, or whose code is gone because a new version is out. */
export function RouteError() {
  const { t } = useTranslation();
  return (
    <div role="alert">
      <EmptyState
        title={t('errors.crash')}
        detail={t('errors.crashDetail')}
        action={<Button onClick={() => window.location.reload()}>{t('errors.reload')}</Button>}
      />
    </div>
  );
}
