import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Table = ({ className, ...props }: ComponentProps<'table'>) => (
  // relative: visually hidden text inside is placed against this box, not against the page.
  <div className="relative overflow-x-auto">
    <table className={cn('w-full border-collapse text-left', className)} {...props} />
  </div>
);
export const TableHeader = ({ className, ...props }: ComponentProps<'thead'>) => (
  <thead className={cn('border-b bg-muted/60 text-muted-foreground', className)} {...props} />
);
export const TableBody = ({ className, ...props }: ComponentProps<'tbody'>) => (
  <tbody className={cn('divide-y', className)} {...props} />
);
export const TableRow = ({ className, ...props }: ComponentProps<'tr'>) => (
  <tr className={cn('transition-colors duration-150', className)} {...props} />
);
export const TableHead = ({ className, ...props }: ComponentProps<'th'>) => (
  <th
    scope="col"
    className={cn('h-10 px-4 text-sm font-medium whitespace-nowrap', className)}
    {...props}
  />
);
export const TableCell = ({ className, ...props }: ComponentProps<'td'>) => (
  <td className={cn('px-4 py-2.5 align-middle', className)} {...props} />
);
