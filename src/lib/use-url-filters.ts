import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

type Patch<T> = { [K in keyof T]?: string | number | boolean | null | undefined };

/**
 * The filters of a list, kept in the address so that a link, the back button and a reload show the
 * same list. `parse` turns whatever stands in the address into filters the API accepts.
 */
export function useUrlFilters<T extends { page: number }>(parse: (params: URLSearchParams) => T) {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parse(params), [parse, params]);

  const setFilters = useCallback(
    (patch: Patch<T>) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          // Another filter means another list, which starts at its first page.
          if (!('page' in patch)) next.delete('page');
          for (const [name, value] of Object.entries(patch)) {
            if (value === undefined || value === null || value === '') next.delete(name);
            else next.set(name, String(value));
          }
          if (next.get('page') === '1') next.delete('page');
          return next;
        },
        { replace: !('page' in patch) },
      );
    },
    [setParams],
  );
  const clearFilters = useCallback(() => setParams({}, { replace: true }), [setParams]);

  return { filters, setFilters, clearFilters };
}

/** Whether anything but the order and the page was chosen. */
export const isNarrowed = ({ page, sort, ...rest }: { page: number; sort?: unknown }) =>
  Object.values(rest).some((value) => value !== undefined);

// What a filter reads from the address. A value the API would refuse counts as not given.
export const readPage = (params: URLSearchParams) => readInteger(params, 'page', 1, 1_000_000) ?? 1;

export function readInteger(params: URLSearchParams, name: string, min: number, max: number) {
  const text = params.get(name);
  if (text === null || !/^\d{1,10}$/.test(text)) return undefined;
  const value = Number(text);
  return value >= min && value <= max ? value : undefined;
}

export const readText = (params: URLSearchParams, name: string, maxLength: number) =>
  params.get(name)?.trim().slice(0, maxLength) || undefined;

export function readOption<T extends string>(
  params: URLSearchParams,
  name: string,
  options: readonly T[],
) {
  const value = params.get(name);
  return options.find((option) => option === value);
}

export function readBoolean(params: URLSearchParams, name: string) {
  const value = params.get(name);
  return value === 'true' ? true : value === 'false' ? false : undefined;
}
