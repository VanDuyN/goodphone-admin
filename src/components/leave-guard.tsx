import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { type BlockerFunction, useBlocker } from 'react-router';
import { ConfirmDialog } from './confirm-dialog';

/** Asks before what was typed is lost, inside the site and when the tab closes. */
export function LeaveGuard({ when }: { when: () => boolean }) {
  const { t } = useTranslation();
  const shouldBlock: BlockerFunction = ({ currentLocation, nextLocation }) =>
    // Signed out: there is no page to come back to.
    nextLocation.pathname !== '/login' &&
    currentLocation.pathname !== nextLocation.pathname &&
    when();
  const blocker = useBlocker(shouldBlock);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (when()) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [when]);

  return (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      onClose={() => blocker.reset?.()}
      title={t('products.leaveTitle')}
      description={t('products.leaveDetail')}
      confirmLabel={t('products.leave')}
      cancelLabel={t('products.stay')}
      destructive
      onConfirm={() => blocker.proceed?.()}
    />
  );
}
