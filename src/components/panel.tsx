import { type ReactNode, useId } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  title: string;
  detail?: ReactNode;
  actions?: ReactNode;
  className?: string;
  /** Takes the padding away, for a table that runs to the edges. */
  flush?: boolean;
  children: ReactNode;
}

/** A titled part of a page. */
export function Panel({ title, detail, actions, className, flush, children }: Props) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn('min-w-0 rounded-lg border bg-card', className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-4 pb-3">
        <div className="min-w-0">
          <h2 id={id} className="text-base font-semibold">
            {title}
          </h2>
          {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
        </div>
        {actions}
      </div>
      <div className={flush ? undefined : 'px-5 pb-5'}>{children}</div>
    </section>
  );
}
