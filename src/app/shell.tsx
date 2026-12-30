import {
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  MessageSquareText,
  Package,
  Smartphone,
  TicketPercent,
  UsersRound,
  X,
} from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { signOut } from '@/api/auth';
import { LanguageSwitch } from '@/components/language-switch';
import { overlayClasses } from '@/components/ui/dialog';
import { fullName } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useSession } from '@/stores/session';

const PLACES = [
  { to: '/', key: 'dashboard', icon: LayoutDashboard },
  { to: '/orders', key: 'orders', icon: Package },
  { to: '/products', key: 'products', icon: Smartphone },
  { to: '/customers', key: 'customers', icon: UsersRound },
  { to: '/discounts', key: 'discounts', icon: TicketPercent },
  { to: '/reviews', key: 'reviews', icon: MessageSquareText },
] as const satisfies readonly { to: string; key: string; icon: LucideIcon }[];

const onShell = 'focus-visible:outline-signal';

function Rail() {
  const { t } = useTranslation();
  const user = useSession((state) => state.user);
  return (
    <div className="flex h-full flex-col bg-shell text-shell-foreground">
      <div className="flex h-16 items-center gap-2.5 px-5 text-base font-semibold text-white">
        <img src="/logo.webp" alt="" className="size-8" />
        Good Phone
      </div>
      <nav aria-label={t('shell.nav')} className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="flex flex-col gap-1">
          {PLACES.map(({ to, key, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex h-10 items-center gap-3 rounded-md px-3 font-medium transition-colors duration-150 pointer-coarse:h-12',
                    onShell,
                    isActive ? 'bg-signal text-[#0d281e]' : 'hover:bg-shell-hover hover:text-white',
                  )
                }
              >
                <Icon className="size-4.5 shrink-0" aria-hidden />
                {t(`shell.${key}`)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex flex-col gap-3 border-t border-shell-hover p-3">
        <LanguageSwitch onShell />
        {user && (
          <div className="px-3">
            <p className="truncate font-medium text-white">{fullName(user)}</p>
            <p className="truncate text-xs">{user.email}</p>
          </div>
        )}
        <button
          type="button"
          onClick={signOut}
          className={cn(
            'flex h-10 items-center gap-3 rounded-md px-3 text-left font-medium transition-colors duration-150 hover:bg-shell-hover hover:text-white pointer-coarse:h-12',
            onShell,
          )}
        >
          <LogOut className="size-4.5" aria-hidden />
          {t('shell.signOut')}
        </button>
      </div>
    </div>
  );
}

export function Shell() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const [menuAt, setMenuAt] = useState<string | null>(null);

  // Another screen: start reading it from its top, with the keyboard too.
  const shown = useRef(pathname);
  useEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="lg:pl-58">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-card px-4 py-2 font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('common.skipToContent')}
      </a>
      <div className="fixed inset-y-0 left-0 hidden w-58 lg:block">
        <Rail />
      </div>

      <div className="sticky top-0 z-30 flex h-14 items-center gap-2 bg-shell px-2 font-semibold text-white lg:hidden">
        {/* Open on the page where it was opened: following a link closes it. */}
        <Dialog.Root
          open={menuAt === pathname}
          onOpenChange={(open) => setMenuAt(open ? pathname : null)}
        >
          <Dialog.Trigger
            aria-label={t('shell.openMenu')}
            className={cn(
              'grid size-11 place-items-center rounded-md hover:bg-shell-hover',
              onShell,
            )}
          >
            <Menu className="size-5" aria-hidden />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className={overlayClasses} />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] animate-slide-in"
            >
              <Dialog.Title className="sr-only">{t('shell.nav')}</Dialog.Title>
              <Rail />
              <Dialog.Close
                aria-label={t('shell.closeMenu')}
                className={cn(
                  'absolute top-2.5 right-2 grid size-11 place-items-center rounded-md text-white hover:bg-shell-hover',
                  onShell,
                )}
              >
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <img src="/logo.webp" alt="" className="size-7" />
        Good Phone
      </div>

      <main
        ref={main}
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 outline-none sm:px-6 lg:px-8"
      >
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  );
}
