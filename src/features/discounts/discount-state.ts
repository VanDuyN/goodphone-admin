import type { Discount } from '@/api/types';

/** Why a code works or does not work on a day; the first reason that applies. */
export function discountState(discount: Discount, day: string) {
  if (!discount.isActive) return 'off' as const;
  if (discount.endsOn !== null && discount.endsOn < day) return 'ended' as const;
  if (discount.maxUses !== null && discount.timesUsed >= discount.maxUses) return 'usedUp' as const;
  if (discount.startsOn !== null && discount.startsOn > day) return 'upcoming' as const;
  return 'active' as const;
}
