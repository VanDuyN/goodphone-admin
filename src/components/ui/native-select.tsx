import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { controlClasses } from './input';

/** The browser's own list: right on a phone, with a keyboard and with a screen reader. */
export const NativeSelect = ({ className, ...props }: ComponentProps<'select'>) => (
  <div className={cn('relative', className)}>
    <select
      className={cn(controlClasses, 'h-9 appearance-none truncate pr-9 pointer-coarse:h-11')}
      {...props}
    />
    <ChevronDown
      aria-hidden
      className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
    />
  </div>
);
