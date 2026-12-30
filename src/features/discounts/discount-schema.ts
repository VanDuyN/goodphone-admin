import { z } from 'zod';
import type { Discount, DiscountInput, DiscountLimits } from '@/api/types';
import { isDay } from '@/lib/vietnam-time';

const BILLION = 1_000_000_000;
const day = z.string().refine((value) => value === '' || isDay(value), 'discounts.invalid.day');
const optional = (max: number, message: string) =>
  z.number().int(message).min(1, message).max(max, message).nullable();

/** The limits of the API. Messages are keys of src/i18n. */
export const discountSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9-]{3,20}$/, 'discounts.invalid.code'),
    kind: z.enum(['percent', 'amount']),
    value: z.number().nullable(),
    maxAmount: optional(BILLION, 'discounts.invalid.amount'),
    minSubtotal: z.number().max(BILLION, 'discounts.invalid.minSubtotal').nullable(),
    startsOn: day,
    endsOn: day,
    maxUses: optional(1_000_000, 'discounts.invalid.uses'),
    oncePerCustomer: z.boolean(),
    isActive: z.boolean(),
  })
  .superRefine(({ kind, value, startsOn, endsOn }, context) => {
    const max = kind === 'percent' ? 100 : BILLION;
    if (value === null || value < 1 || value > max) {
      context.addIssue({ code: 'custom', path: ['value'], message: `discounts.invalid.${kind}` });
    }
    if (startsOn && endsOn && endsOn < startsOn) {
      context.addIssue({ code: 'custom', path: ['endsOn'], message: 'discounts.invalid.endsOn' });
    }
  });

export type DiscountValues = z.infer<typeof discountSchema>;

export const toValues = (discount: Discount | null): DiscountValues => ({
  code: discount?.code ?? '',
  kind: discount?.kind ?? 'percent',
  value: discount?.value ?? null,
  maxAmount: discount?.maxAmount ?? null,
  minSubtotal: discount?.minSubtotal || null,
  startsOn: discount?.startsOn ?? '',
  endsOn: discount?.endsOn ?? '',
  maxUses: discount?.maxUses ?? null,
  oncePerCustomer: discount?.oncePerCustomer ?? false,
  isActive: discount?.isActive ?? true,
});

/** The part that can still be changed once the code exists. */
export const toLimits = (values: DiscountValues): DiscountLimits => ({
  // Only a percentage has a most it can take off.
  maxAmount: values.kind === 'percent' ? values.maxAmount : null,
  minSubtotal: values.minSubtotal ?? 0,
  startsOn: values.startsOn || null,
  endsOn: values.endsOn || null,
  maxUses: values.maxUses,
  oncePerCustomer: values.oncePerCustomer,
  isActive: values.isActive,
});

export const toInput = (values: DiscountValues): DiscountInput => ({
  code: values.code,
  kind: values.kind,
  value: values.value ?? 0,
  ...toLimits(values),
});
