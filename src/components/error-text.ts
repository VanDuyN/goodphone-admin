import type { TFunction } from 'i18next';
import { ApiError } from '@/api/errors';
import { vi } from '@/i18n/vi';

type Code = keyof typeof vi.errors.code;
const isKnown = (code: string): code is Code => Object.hasOwn(vi.errors.code, code);

/** What went wrong and what to do about it, by the code of the API. */
export function errorText(t: TFunction, error: unknown): string {
  if (!(error instanceof ApiError)) return t('errors.code.UNEXPECTED');
  if (error.code === 'TOO_MANY_REQUESTS' && error.retryAfter) {
    return t('errors.retryAfter', { seconds: error.retryAfter });
  }
  if (isKnown(error.code)) return t(`errors.code.${error.code}`);
  // A code this site has not heard of: the server's own words say more than "unexpected".
  return error.status !== null && error.status < 500 ? error.message : t('errors.code.UNEXPECTED');
}
