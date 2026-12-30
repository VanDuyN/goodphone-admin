import { describe, expect, it } from 'vitest';
import type { SalesDay } from '@/api/types';
import { periodRange } from '@/features/dashboard/periods';
import { axisTicks, toBars } from '@/features/dashboard/sales-bars';
import {
  discountSchema,
  toLimits,
  toValues as discountValues,
} from '@/features/discounts/discount-schema';
import { discountState } from '@/features/discounts/discount-state';
import { parseOrderFilters } from '@/features/orders/order-filters';
import { parseProductFilters } from '@/features/products/product-filters';
import {
  changesSince,
  NEW_PRODUCT,
  productSchema,
  toValues,
} from '@/features/products/product-schema';
import { en } from '@/i18n/en';
import { vi } from '@/i18n/vi';
import { formatDateTime, formatMoney } from '@/lib/format';
import { isPhone } from '@/lib/phone';
import { addDays, dayOf, isDay } from '@/lib/vietnam-time';
import { discount, product } from './support/data';

/** The field and message of everything a schema refuses. */
const problems = (
  result: ReturnType<typeof productSchema.safeParse> | ReturnType<typeof discountSchema.safeParse>,
) =>
  Object.fromEntries(
    (result.error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]),
  );

describe('product form', () => {
  const valid = toValues(product);

  it('accepts a product as the API sends it', () => {
    expect(productSchema.safeParse(valid).success).toBe(true);
  });

  it('names every field that is missing', () => {
    expect(Object.keys(problems(productSchema.safeParse(NEW_PRODUCT))).sort()).toEqual([
      'brand',
      'name',
      'price',
      'stock',
    ]);
  });

  it.each([
    ['price', { price: 0 }],
    ['price', { price: 1_000_000_001 }],
    ['stock', { stock: -1 }],
    ['stock', { stock: 100_001 }],
    ['name', { name: 'x'.repeat(151) }],
    ['originalPrice', { originalPrice: 15_000_000 }],
    ['versionName', { model: 'Pixel' }],
    ['model', { versionName: '256 GB' }],
  ])('refuses %s in %j', (field, change) => {
    expect(problems(productSchema.safeParse({ ...valid, ...change }))).toHaveProperty(field);
  });

  it('sends only what changed', () => {
    expect(changesSince(product, valid)).toEqual({});
    expect(changesSince(product, { ...valid, name: 'Pixel 12a' })).toEqual({ name: 'Pixel 12a' });
  });

  it('sends a stock with the one it was counted from', () => {
    expect(changesSince(product, { ...valid, stock: 9 })).toEqual({ stock: 9, expectedStock: 5 });
  });

  it('sends both parts of a version together', () => {
    const base = { ...product, model: 'Pixel 12', versionName: '128 GB' };
    expect(changesSince(base, { ...toValues(base), versionName: '256 GB' })).toEqual({
      model: 'Pixel 12',
      versionName: '256 GB',
    });
  });
});

describe('discount form', () => {
  const valid = discountValues(discount);

  it.each([
    ['code', { code: 'a!' }],
    ['value', { value: 101 }],
    ['value', { value: null }],
    ['value', { kind: 'amount' as const, value: 1_000_000_001 }],
    ['maxUses', { maxUses: 0 }],
    ['startsOn', { startsOn: '2026-02-30' }],
    ['endsOn', { startsOn: '2026-05-02', endsOn: '2026-05-01' }],
  ])('refuses %s in %j', (field, change) => {
    expect(problems(discountSchema.safeParse({ ...valid, ...change }))).toHaveProperty(field);
  });

  it('writes the code in capitals', () => {
    expect(discountSchema.parse({ ...valid, code: ' tet10 ' }).code).toBe('TET10');
  });

  it('drops the most a fixed amount takes off', () => {
    expect(toLimits({ ...valid, kind: 'amount' }).maxAmount).toBeNull();
  });

  it.each([
    ['active', {}],
    ['active', { startsOn: '2026-05-10', endsOn: '2026-05-10' }],
    ['off', { isActive: false, endsOn: '2026-01-01' }],
    ['ended', { endsOn: '2026-05-09' }],
    ['usedUp', { maxUses: 3, timesUsed: 3 }],
    ['upcoming', { startsOn: '2026-05-11' }],
  ])('is %s with %j', (state, change) => {
    expect(discountState({ ...discount, ...change }, '2026-05-10')).toBe(state);
  });
});

describe('filters from the address', () => {
  it('ignores what the API would refuse', () => {
    const filters = parseOrderFilters(
      new URLSearchParams('page=0&status=lost&from=2026-02-30&sort=oldest&q=%20an%20'),
    );
    expect(filters).toMatchObject({ page: 1, sort: 'oldest', q: 'an' });
    expect(filters.status).toBeUndefined();
    expect(filters.from).toBeUndefined();
  });

  it('ignores a period that ends before it starts', () => {
    const filters = parseOrderFilters(new URLSearchParams('from=2026-05-02&to=2026-05-01'));
    expect([filters.from, filters.to]).toEqual([undefined, undefined]);
  });

  it('reads the filters of products', () => {
    expect(
      parseProductFilters(new URLSearchParams('page=3&isHidden=true&sort=stock_asc&brand=Apple')),
    ).toMatchObject({ page: 3, isHidden: true, sort: 'stock_asc', brand: 'Apple' });
  });
});

describe('days in Vietnam', () => {
  it('starts a day at 17:00 UTC', () => {
    expect(dayOf(new Date('2026-05-01T16:59:59Z'))).toBe('2026-05-01');
    expect(dayOf(new Date('2026-05-01T17:00:00Z'))).toBe('2026-05-02');
  });

  it('counts over months and leap days', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(isDay('2026-02-29')).toBe(false);
  });

  it.each([
    ['last7', '2026-01-09', '2026-01-15'],
    ['thisMonth', '2026-01-01', '2026-01-15'],
    ['lastMonth', '2025-12-01', '2025-12-31'],
    ['thisYear', '2026-01-01', '2026-01-15'],
    ['lastYear', '2025-01-01', '2025-12-31'],
  ] as const)('knows %s', (period, from, to) => {
    expect(periodRange(period, '2026-01-15')).toEqual({ from, to });
  });
});

describe('sales chart', () => {
  const days = (count: number): SalesDay[] =>
    Array.from({ length: count }, (_, index) => ({
      day: addDays('2026-01-01', index),
      orders: 1,
      revenue: 10,
    }));

  it('shows days up to two months, then months', () => {
    expect(toBars(days(62))).toMatchObject({ byMonth: false });
    const { byMonth, bars } = toBars(days(90));
    expect(byMonth).toBe(true);
    expect(bars.map(({ key, revenue }) => [key, revenue])).toEqual([
      ['2026-01', 310],
      ['2026-02', 280],
      ['2026-03', 310],
    ]);
  });

  it.each([1, 7, 999, 12_990_000, 250_000_001])('has an axis that reaches %d', (max) => {
    const ticks = axisTicks(max);
    expect(ticks[0]).toBe(0);
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(max);
    expect(ticks.length).toBeLessThanOrEqual(5);
  });

  it('has an axis without sales', () => {
    expect(axisTicks(0)).toEqual([0]);
  });
});

it('writes money and time the Vietnamese way, wherever the browser is', () => {
  expect(formatMoney(12_990_000).replace(/\s/g, ' ')).toBe('12.990.000 ₫');
  // 18:30 UTC is already the next day in Vietnam, and still the same day in New York.
  expect(formatDateTime('2026-05-01T18:30:00Z')).toContain('02/05/2026');
});

it.each([
  ['0912 345 678', true],
  ['+84912345678', true],
  ['0212345678', false],
  ['091234567', false],
])('judges the phone number %s', (phone, valid) => {
  expect(isPhone(phone)).toBe(valid);
});

it('fills the same placeholders in both languages', () => {
  const placeholders = (words: object, path = ''): string[] =>
    Object.entries(words).flatMap(([key, value]: [string, string | object]) =>
      typeof value === 'string'
        ? [
            `${path}${key}: ${[...value.matchAll(/{{\w+}}/g)]
              .map(([name]) => name)
              .sort()
              .join()}`,
          ]
        : placeholders(value, `${path}${key}.`),
    );
  expect(placeholders(en)).toEqual(placeholders(vi));
});
