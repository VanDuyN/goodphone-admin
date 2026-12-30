import { useQuery } from '@tanstack/react-query';
import { Controller, type UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { brandsQuery } from '@/api/products';
import { SPEC_GROUPS, type SpecGroup } from '@/api/types';
import { Field, SwitchField } from '@/components/field';
import { useFieldText } from '@/components/form-error';
import { NumberInput } from '@/components/number-input';
import { Panel } from '@/components/panel';
import { Input } from '@/components/ui/input';
import type { ProductValues } from './product-schema';

/** Everything about a product but its pictures, the same for a new one and for changing one. */
export function ProductFields({ form }: { form: UseFormReturn<ProductValues> }) {
  const { t } = useTranslation();
  const fieldText = useFieldText();
  const brands = useQuery(brandsQuery()).data?.items ?? [];
  const { register, control, formState } = form;
  const { errors } = formState;
  const number = (name: 'price' | 'originalPrice' | 'stock', unit?: string) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field
          label={t(`products.${name}`)}
          optional={name === 'originalPrice'}
          error={fieldText(errors[name])}
        >
          <NumberInput {...field} {...(unit && { unit })} />
        </Field>
      )}
    />
  );

  return (
    <>
      <Panel title={t('products.basics')}>
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <Field label={t('products.name')} error={fieldText(errors.name)}>
            <Input autoComplete="off" {...register('name')} />
          </Field>
          <Field label={t('products.brand')} error={fieldText(errors.brand)}>
            <Input autoComplete="off" list="brands" {...register('brand')} />
          </Field>
          <datalist id="brands">
            {brands.map(({ name }) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>
      </Panel>

      <Panel title={t('products.pricing')}>
        <div className="grid items-start gap-4 sm:grid-cols-3">
          {number('price', '₫')}
          {number('originalPrice', '₫')}
          {number('stock')}
        </div>
        <div className="mt-5">
          <Controller
            control={control}
            name="isHidden"
            render={({ field }) => (
              <SwitchField
                label={t('products.hiddenLabel')}
                hint={t('products.hiddenHint')}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </div>
      </Panel>

      <Panel
        title={t('products.version')}
        detail={<span className="block max-w-prose">{t('products.versionHint')}</span>}
      >
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Field label={t('products.model')} optional error={fieldText(errors.model)}>
            <Input autoComplete="off" {...register('model')} />
          </Field>
          <Field label={t('products.versionName')} optional error={fieldText(errors.versionName)}>
            <Input autoComplete="off" {...register('versionName')} />
          </Field>
        </div>
      </Panel>

      <Panel title={t('products.specs')} detail={t('products.specsHint')}>
        <div className="flex flex-col divide-y">
          {(Object.keys(SPEC_GROUPS) as SpecGroup[]).map((group) => (
            <fieldset key={group} className="grid gap-4 py-5 first:pt-1 last:pb-0 sm:grid-cols-2">
              <legend className="float-left font-semibold sm:col-span-2">
                {t(`products.specGroup.${group}`)}
              </legend>
              {SPEC_GROUPS[group].map((name) => (
                <Field
                  key={name}
                  label={t(`products.spec.${name}`)}
                  error={fieldText(errors.specs?.[name])}
                >
                  <Input autoComplete="off" {...register(`specs.${name}`)} />
                </Field>
              ))}
            </fieldset>
          ))}
        </div>
      </Panel>
    </>
  );
}
