import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { changeDelivery } from '@/api/orders';
import type { DeliveryInput, Order } from '@/api/types';
import { Field } from '@/components/field';
import { showServerErrors, useFieldText } from '@/components/form-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import { isPhone, normalisePhone } from '@/lib/phone';
import { useOrderChange } from './use-order-change';

const line = z.string().trim().min(1, 'orders.fieldInvalid').max(100, 'orders.fieldInvalid');
const schema = z.object({
  recipientName: line,
  phone: z.string().refine(isPhone, 'orders.phoneInvalid').transform(normalisePhone),
  shippingAddress: z.object({ street: line, ward: line, district: line, city: line }),
  note: z.string().trim().max(500, 'orders.noteInvalid'),
});
const FIELDS = [
  'recipientName',
  'phone',
  'shippingAddress.street',
  'shippingAddress.ward',
  'shippingAddress.district',
  'shippingAddress.city',
  'note',
] as const;

export function DeliveryDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const { t } = useTranslation();
  const fieldText = useFieldText();
  const change = useOrderChange(onClose);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      recipientName: order.recipientName,
      phone: order.phone,
      shippingAddress: order.shippingAddress,
      note: order.note ?? '',
    } satisfies DeliveryInput,
  });
  const { errors, dirtyFields, isDirty } = form.formState;

  const save = form.handleSubmit((values) => {
    if (!isDirty) return onClose();
    // Only what was touched: the customer may be correcting the rest at the same time.
    const input: Partial<DeliveryInput> = {
      ...(dirtyFields.recipientName && { recipientName: values.recipientName }),
      ...(dirtyFields.phone && { phone: values.phone }),
      ...(Object.values(dirtyFields.shippingAddress ?? {}).some(Boolean) && {
        shippingAddress: values.shippingAddress,
      }),
      ...(dirtyFields.note && { note: values.note }),
    };
    change.mutate(
      { run: () => changeDelivery(order.id, input), done: () => t('orders.deliverySaved') },
      { onError: (error) => showServerErrors(error, FIELDS, form.setError) },
    );
  });

  return (
    <Dialog open onOpenChange={(open) => !open && !change.isPending && onClose()}>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>{t('orders.editDelivery')}</DialogTitle>
        <form noValidate onSubmit={save} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('orders.recipientName')} error={fieldText(errors.recipientName)}>
              <Input {...form.register('recipientName')} />
            </Field>
            <Field label={t('orders.phone')} error={fieldText(errors.phone)}>
              <Input type="tel" {...form.register('phone')} />
            </Field>
            {(['street', 'ward', 'district', 'city'] as const).map((part) => (
              <Field
                key={part}
                label={t(`orders.${part}`)}
                error={fieldText(errors.shippingAddress?.[part])}
              >
                <Input {...form.register(`shippingAddress.${part}`)} />
              </Field>
            ))}
          </div>
          <Field label={t('orders.note')} optional error={fieldText(errors.note)}>
            <Textarea {...form.register('note')} />
          </Field>
          {change.error && (
            <p role="alert" className="text-destructive">
              {change.error}
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" disabled={change.isPending} onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" pending={change.isPending}>
              {t('common.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
