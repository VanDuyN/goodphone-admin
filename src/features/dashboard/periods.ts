import { addDays } from '@/lib/vietnam-time';

export const PERIODS = [
  'last7',
  'thisMonth',
  'lastMonth',
  'last90',
  'thisYear',
  'lastYear',
] as const;
export type Period = (typeof PERIODS)[number];

/** The first and last day of a period, seen from `day`. */
export function periodRange(period: Period, day: string): { from: string; to: string } {
  const month = `${day.slice(0, 7)}-01`;
  const year = Number(day.slice(0, 4));
  switch (period) {
    case 'last7':
      return { from: addDays(day, -6), to: day };
    case 'last90':
      return { from: addDays(day, -89), to: day };
    case 'thisMonth':
      return { from: month, to: day };
    case 'lastMonth': {
      const to = addDays(month, -1);
      return { from: `${to.slice(0, 7)}-01`, to };
    }
    case 'thisYear':
      return { from: `${year}-01-01`, to: day };
    case 'lastYear':
      return { from: `${year - 1}-01-01`, to: `${year - 1}-12-31` };
  }
}
