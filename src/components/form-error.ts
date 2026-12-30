import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/errors';

/**
 * Forms keep the key of a message, not its words, so that the words follow the language. What the
 * server says about a field is already words and is shown as it is.
 */
export function useFieldText() {
  const { t, i18n } = useTranslation();
  return (error: { message?: string } | undefined) => {
    const message = error?.message;
    return message && i18n.exists(message) ? t(message as 'errors.code.VALIDATION_ERROR') : message;
  };
}

/** Puts what the server found wrong next to its field. Says whether every remark found one. */
export function showServerErrors<T extends FieldValues>(
  error: unknown,
  fields: readonly Path<T>[],
  setError: UseFormSetError<T>,
) {
  if (!(error instanceof ApiError) || error.details.length === 0) return false;
  let all = true;
  for (const { field, message } of error.details) {
    const known = fields.find((name) => name === field);
    if (known) setError(known, { type: 'server', message });
    else all = false;
  }
  return all;
}
