import type { SalesDay } from '@/api/types';

/** One column of the chart: a day, or a month when there would be too many days to tell apart. */
export interface Bar {
  /** `YYYY-MM-DD`, or `YYYY-MM` for a month. */
  key: string;
  orders: number;
  revenue: number;
}
const MOST_DAYS = 62;

export function toBars(days: SalesDay[]): { byMonth: boolean; bars: Bar[] } {
  if (days.length <= MOST_DAYS) {
    return {
      byMonth: false,
      bars: days.map(({ day, orders, revenue }) => ({ key: day, orders, revenue })),
    };
  }
  const months = new Map<string, Bar>();
  for (const { day, orders, revenue } of days) {
    const key = day.slice(0, 7);
    const sum = months.get(key) ?? { key, orders: 0, revenue: 0 };
    months.set(key, { key, orders: sum.orders + orders, revenue: sum.revenue + revenue });
  }
  return { byMonth: true, bars: [...months.values()] };
}

/** Round values for the axis, from 0 to at least `max`, in at most four steps. */
export function axisTicks(max: number): number[] {
  if (max <= 0) return [0];
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((times) => times * power).find((size) => size >= rough);
  const size = Math.max(1, step ?? 10 * power);
  return Array.from({ length: Math.ceil(max / size) + 1 }, (_, index) => index * size);
}
