import { type ComponentProps, useLayoutEffect, useRef } from 'react';
import { Input } from './ui/input';

const grouped = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
const digitsOf = (text: string) => text.replace(/\D/g, '');

interface Props extends Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type'> {
  value: number | null;
  onChange: (value: number | null) => void;
  /** Written after the number, such as `₫`. */
  unit?: string;
}

/** A whole number, written in groups of three while typing. Everything but digits is dropped. */
export function NumberInput({ value, onChange, unit, ...props }: Props) {
  const text = value === null ? '' : grouped.format(value);
  // Regrouping replaces the text, which would throw the caret to its end. It is put back where it
  // has as many digits after it as before.
  const caret = useRef<{ input: HTMLInputElement; digitsAfter: number } | null>(null);
  useLayoutEffect(() => {
    if (!caret.current) return;
    const { input, digitsAfter } = caret.current;
    caret.current = null;
    let position = input.value.length;
    while (position > 0 && digitsOf(input.value.slice(position)).length < digitsAfter) {
      position -= 1;
    }
    // Before a dot rather than after it, where backspace would only take the dot.
    if (/\D/.test(input.value.charAt(position - 1))) position -= 1;
    input.setSelectionRange(position, position);
  });

  return (
    <div className="relative">
      <Input
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={({ target }) => {
          caret.current = {
            input: target,
            digitsAfter: digitsOf(target.value.slice(target.selectionStart ?? undefined)).length,
          };
          // Twelve digits are more than any limit, and still an exact number.
          const digits = digitsOf(target.value).slice(0, 12);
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
