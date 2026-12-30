import type { ComponentProps } from 'react';
import { Input } from './ui/input';

const grouped = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

interface Props extends Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type'> {
  value: number | null;
  onChange: (value: number | null) => void;
  /** Written after the number, such as `₫`. */
  unit?: string;
}

/** A whole number, written in groups of three while typing. Everything but digits is dropped. */
export function NumberInput({ value, onChange, unit, ...props }: Props) {
  return (
    <div className="relative">
      <Input
        inputMode="numeric"
        autoComplete="off"
        value={value === null ? '' : grouped.format(value)}
        onChange={(event) => {
          // Twelve digits are more than any limit, and still an exact number.
          const digits = event.target.value.replace(/\D/g, '').slice(0, 12);
          onChange(digits === '' ? null : Number(digits));
        }}
        className={unit ? 'pr-9 text-right' : 'text-right'}
        {...props}
      />
      {unit && (
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
        >
          {unit}
        </span>
      )}
    </div>
  );
}
