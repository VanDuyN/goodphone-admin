import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from './confirm-dialog';
import { Field } from './field';
import { Textarea } from './ui/input';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  description: ReactNode;
  label: string;
  confirmLabel: string;
  onConfirm: (reason: string) => void;
  pending: boolean;
  error?: string | undefined;
}

/** Like ConfirmDialog, for what the customer is told a reason for: 10 to 500 characters. */
export function ReasonDialog({ label, onConfirm, ...dialog }: Props) {
  const { t } = useTranslation();
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const text = reason.trim();
  const valid = text.length >= 10 && text.length <= 500;

  return (
    <ConfirmDialog
      {...dialog}
      destructive
      onConfirm={() => {
        setTried(true);
        if (valid) onConfirm(text);
      }}
    >
      <Field
        label={label}
        hint={`${text.length}/500`}
        error={tried && !valid ? t('orders.reasonInvalid') : undefined}
      >
        <Textarea value={reason} onChange={(event) => setReason(event.target.value)} />
      </Field>
    </ConfirmDialog>
  );
}
