import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const controlClasses =
  'w-full min-w-0 rounded-md border border-input bg-card px-3 text-foreground transition-colors duration-150 placeholder:text-muted-foreground hover:border-muted-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:outline-destructive pointer-coarse:text-base';

export const Input = ({ className, type = 'text', ...props }: ComponentProps<'input'>) => (
  <input
    type={type}
    className={cn(controlClasses, 'h-9 pointer-coarse:h-11', className)}
    {...props}
  />
);

export const Textarea = ({ className, ...props }: ComponentProps<'textarea'>) => (
  <textarea className={cn(controlClasses, 'min-h-24 py-2', className)} {...props} />
);
