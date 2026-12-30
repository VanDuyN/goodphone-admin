import { ArrowLeft } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { Button } from './ui/button';

interface Props {
  title: string;
  /** Stands next to the title: a status. */
  aside?: ReactNode;
  detail?: ReactNode;
  actions?: ReactNode;
  /** The list this page belongs to. The way back keeps the filters the visitor came with. */
  parent?: { to: string; label: string };
}

export function PageHeader({ title, aside, detail, actions, parent }: Props) {
  const { t } = useTranslation();
  const location = useLocation();
  const from = (location.state as { list?: string } | null)?.list;
  useEffect(() => {
    document.title = `${title} · Good Phone Admin`;
  }, [title]);

  return (
    <header className="flex flex-col gap-1">
      {parent && (
        <Button asChild variant="link" size="inline" className="self-start py-1">
          <Link to={from?.startsWith(parent.to) ? from : parent.to}>
            <ArrowLeft aria-hidden />
            <span className="sr-only">{t('common.back')}: </span>
            {parent.label}
          </Link>
        </Button>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <h1 className="text-2xl leading-tight font-semibold break-words">{title}</h1>
            {aside}
          </div>
          {detail && <div className="mt-1 text-muted-foreground">{detail}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
