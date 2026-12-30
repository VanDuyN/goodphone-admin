import {
  ORDER_GROUPS,
  ORDER_SORTS,
  ORDER_STATUSES,
  type OrderFilters,
  RETURN_STATUSES,
} from '@/api/types';
import { readOption, readPage, readText } from '@/lib/use-url-filters';
import { isDay } from '@/lib/vietnam-time';

export function parseOrderFilters(params: URLSearchParams): OrderFilters {
  const from = readDay(params, 'from');
  const to = readDay(params, 'to');
  const backwards = from !== undefined && to !== undefined && from > to;
  return {
    page: readPage(params),
    q: readText(params, 'q', 100),
    status: readOption(params, 'status', ORDER_STATUSES),
    group: readOption(params, 'group', ORDER_GROUPS),
    returnStatus: readOption(params, 'returnStatus', RETURN_STATUSES),
    customer: readText(params, 'customer', 64),
    from: backwards ? undefined : from,
    to: backwards ? undefined : to,
    sort: readOption(params, 'sort', ORDER_SORTS),
  };
}

function readDay(params: URLSearchParams, name: string) {
  const day = params.get(name) ?? '';
  return isDay(day) ? day : undefined;
}
