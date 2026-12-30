import { z } from 'zod';
import {
  type Product,
  type ProductInput,
  type ProductPatch,
  SPEC_FIELDS,
  type SpecField,
  type Specs,
} from '@/api/types';

const whole = (min: number, max: number, message: string) =>
  z.number({ error: message }).int(message).min(min, message).max(max, message);
const text = (min: number, max: number, message: string) =>
  z.string().trim().min(min, message).max(max, message);
const spec = text(0, 300, 'products.invalid.spec');

/** The limits of the API. Messages are keys of src/i18n. */
export const productSchema = z
  .object({
    name: text(1, 150, 'products.invalid.name'),
    brand: text(1, 50, 'products.invalid.brand'),
    price: whole(1, 1_000_000_000, 'products.invalid.price').nullable(),
    originalPrice: whole(1, 1_000_000_000, 'products.invalid.originalPrice').nullable(),
    stock: whole(0, 100_000, 'products.invalid.stock').nullable(),
    isHidden: z.boolean(),
    model: text(0, 100, 'products.invalid.model'),
    versionName: text(0, 60, 'products.invalid.versionName'),
    specs: z.object(
      Object.fromEntries(SPEC_FIELDS.map((field) => [field, spec])) as Record<
        SpecField,
        typeof spec
      >,
    ),
  })
  .superRefine((values, context) => {
    const fail = (field: string, message: string) =>
      context.addIssue({ code: 'custom', path: [field], message });
    if (values.price === null) fail('price', 'products.invalid.price');
    if (values.stock === null) fail('stock', 'products.invalid.stock');
    if (values.originalPrice !== null && values.originalPrice <= (values.price ?? 0)) {
      fail('originalPrice', 'products.invalid.originalPrice');
    }
    if ((values.model === '') !== (values.versionName === '')) {
      fail(values.model === '' ? 'model' : 'versionName', 'products.invalid.versionPair');
    }
  });

export type ProductValues = z.infer<typeof productSchema>;

const emptySpecs = Object.fromEntries(SPEC_FIELDS.map((field) => [field, ''])) as Specs;

export const NEW_PRODUCT: ProductValues = {
  name: '',
  brand: '',
  price: null,
  originalPrice: null,
  stock: null,
  isHidden: false,
  model: '',
  versionName: '',
  specs: emptySpecs,
};

export const toValues = (product: Product): ProductValues => ({
  name: product.name,
  brand: product.brand,
  price: product.price,
  originalPrice: product.originalPrice,
  stock: product.stock,
  isHidden: product.isHidden,
  model: product.model ?? '',
  versionName: product.versionName ?? '',
  specs: { ...emptySpecs, ...product.specs },
});

/** For values the schema has passed: price and stock are there. */
export const toInput = (values: ProductValues): ProductInput => ({
  ...values,
  price: values.price ?? 0,
  stock: values.stock ?? 0,
  model: values.model || null,
  versionName: values.versionName || null,
});

/**
 * What changed since `base`, so that saving does not put back what somebody else corrected
 * meanwhile. Orders take from the stock all the time: it goes with the number it was changed from.
 */
export function changesSince(base: Product, values: ProductValues): ProductPatch {
  const before = toInput(toValues(base));
  const after = toInput(values);
  const patch: ProductPatch = {};
  const put = <K extends keyof ProductInput>(field: K) => {
    if (after[field] !== before[field]) Object.assign(patch, { [field]: after[field] });
  };
  put('name');
  put('brand');
  put('price');
  put('originalPrice');
  put('isHidden');
  if (after.stock !== before.stock) {
    patch.stock = after.stock;
    patch.expectedStock = before.stock;
  }
  // The two parts of a version are sent together or not at all.
  if (after.model !== before.model || after.versionName !== before.versionName) {
    patch.model = after.model;
    patch.versionName = after.versionName;
  }
  const specs = Object.fromEntries(
    SPEC_FIELDS.filter((field) => after.specs[field] !== before.specs[field]).map((field) => [
      field,
      after.specs[field],
    ]),
  );
  if (Object.keys(specs).length > 0) patch.specs = specs;
  return patch;
}

/** Fields as the API names them in `details`; the same names as in the form. */
export const SERVER_FIELDS = [
  'name',
  'brand',
  'price',
  'originalPrice',
  'stock',
  'model',
  'versionName',
  ...SPEC_FIELDS.map((field) => `specs.${field}` as const),
] as const;
