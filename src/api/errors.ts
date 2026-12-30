/** Codes this site gives itself, beside those of the API. */
export type LocalErrorCode = 'NETWORK' | 'UNEXPECTED';

/** Any request that did not work out, whatever the reason. */
export class ApiError extends Error {
  override name = 'ApiError';
  constructor(
    readonly code: string,
    readonly status: number | null,
    message: string,
    readonly details: { field: string; message: string }[] = [],
    readonly retryAfter: number | null = null,
    readonly requestId: string | null = null,
  ) {
    super(message);
  }
}

export const hasCode = (error: unknown, ...codes: string[]) =>
  error instanceof ApiError && codes.includes(error.code);
