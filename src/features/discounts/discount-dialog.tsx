import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { hasCode } from '@/api/errors';
import { createDiscount, updateDiscount } from '@/api/discounts';
import type { Discount } from '@/api/types';
import { errorText } from '@/components/error-text';
import { Field, SwitchField } from '@/components/field';
import { showServerErrors, useFieldText } from '@/components/form-error';
import { NumberInput } from '@/components/number-input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import {
  discountSchema,
  type DiscountValues,
  toInput,
  toLimits,
  toValues,
} from './discount-schema';

const FIELDS = [
  'code',
  'value',
  'maxAmount',
  'minSubtotal',
  'startsOn',
  'endsOn',
  'maxUses',
] as const;

interface Props {
  /** The code to change; `null` makes a new one. */
  discount: Discount | null;
  onClose: () => void;
}

export function DiscountDialog({ discount, onClose }: Props) {
  const { t } = useTranslation();
  const fieldText = useFieldText();
  const queryClient = useQueryClient();
  const form = useForm({
    resolver: zodResolver(discountSchema),
    defaultValues: toValues(discount),
  });
  const { register, control, formState } = form;
  const { errors } = formState;
  const kind = useWatch({ control, name: 'kind' });

  const save = useMutation({
    meta: { inline: true },
    mutationFn: (values: DiscountValues) =>
      discount ? updateDiscount(discount.code, toLimits(values)) : createDiscount(toInput(values)),
    onSuccess: ({ code }) => {
      toast.success(t(discount ? 'discounts.saved' : 'discounts.created', { code }));
      void queryClient.invalidateQueries({ queryKey: ['discounts'] });
      onClose();
    },
    onError: (error) => {
      if (hasCode(error, 'DISCOUNT_EXISTS')) {
        form.setError('code', { message: 'errors.code.DISCOUNT_EXISTS' }, { shouldFocus: true });
      } else showServerErrors(error, FIELDS, form.setError);
    },
  });

  const number = (
    name: 'value' | 'maxAmount' | 'minSubtotal' | 'maxUses',
    label: string,
    unit?: string,
    hint?: string,
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field
          label={label}
          {...(hint && { hint })}
          optional={name !== 'value'}
          error={fieldText(errors[name])}
        >
          <NumberInput {...field} {...(unit && { unit })} />
        </Field>
      )}
    />
  );

  return (
    <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <DialogContent {...(!discount && { 'aria-describedby': undefined })}>
        <DialogTitle>
          {discount ? t('discounts.editTitle', { code: discount.code }) : t('discounts.add')}
        </DialogTitle>
        {discount && <DialogDescription>{t('discounts.editNote')}</DialogDescription>}
        <form
          noValidate
          onSubmit={form.handleSubmit((values) => save.mutate(values))}
          className="flex flex-col gap-4"
        >
          <div className="grid items-start gap-4 sm:grid-cols-2">
            {!discount && (
              <>
                <Field
                  className="sm:col-span-2"
                  label={t('discounts.code')}
                  hint={t('discounts.codeHint')}
                  error={fieldText(errors.code)}
                >
                  <Input
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    className="uppercase"
                    {...register('code')}
                  />
                </Field>
                <Field label={t('discounts.kind')}>
                  <NativeSelect {...register('kind')}>
                    <option value="percent">{t('discounts.kinds.percent')}</option>
                    <option value="amount">{t('discounts.kinds.amount')}</option>
                  </NativeSelect>
                </Field>
                {kind === 'percent'
                  ? number('value', t('discounts.percentValue'), '%')
                  : number('value', t('discounts.amountValue'), '₫')}
              </>
            )}
            {kind === 'percent' &&
              number('maxAmount', t('discounts.maxAmount'), '₫', t('discounts.maxAmountHint'))}
            {number('minSubtotal', t('discounts.minSubtotal'), '₫', t('discounts.minSubtotalHint'))}
            {number('maxUses', t('discounts.maxUses'), undefined, t('discounts.maxUsesHint'))}
          </div>
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <Field label={t('discounts.startsOn')} optional error={fieldText(errors.startsOn)}>
              <Input type="date" min="2000-01-01" max="2100-12-31" {...register('startsOn')} />
            </Field>
            <Field
              label={t('discounts.endsOn')}
              hint={t('discounts.endsOnHint')}
              optional
              error={fieldText(errors.endsOn)}
            >
              <Input type="date" min="2000-01-01" max="2100-12-31" {...register('endsOn')} />
            </Field>
          </div>
          <Controller
            control={control}
            name="oncePerCustomer"
            render={({ field }) => (
              <SwitchField
                label={t('discounts.once')}
                hint={t('discounts.onceHint')}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <SwitchField
                label={t('discounts.activeLabel')}
                hint={t('discounts.activeHint')}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          {save.error && (
            <p role="alert" className="text-destructive">
              {errorText(t, save.error)}
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" disabled={save.isPending} onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" pending={save.isPending}>
              {discount ? t('common.save') : t('discounts.add')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
