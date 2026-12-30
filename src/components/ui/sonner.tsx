import { CircleAlert, CircleCheck } from 'lucide-react';
import { Toaster as Sonner } from 'sonner';

export const Toaster = () => (
  <Sonner
    position="bottom-right"
    theme="light"
    icons={{
      success: <CircleCheck className="size-4 text-primary" aria-hidden />,
      error: <CircleAlert className="size-4 text-destructive" aria-hidden />,
    }}
    toastOptions={{
      duration: 6000,
      style: {
        background: 'var(--popover)',
        color: 'var(--foreground)',
        border: '1px solid var(--border)',
        fontFamily: 'inherit',
      },
    }}
  />
);
