import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { NumberInput } from '@/components/number-input';

function Price({ initial }: { initial: number | null }) {
  const [value, setValue] = useState(initial);
  return <NumberInput aria-label="price" value={value} onChange={setValue} />;
}

it('groups digits while typing and drops everything else', async () => {
  render(<Price initial={null} />);
  const input = screen.getByRole('textbox');
  await userEvent.type(input, '12a990-000');
  expect(input).toHaveValue('12.990.000');
  await userEvent.clear(input);
  expect(input).toHaveValue('');
});

it('keeps the caret where the visitor types in the middle', async () => {
  render(<Price initial={1_990_000} />);
  const input = screen.getByRole<HTMLInputElement>('textbox');
  await userEvent.type(input, '23', { initialSelectionStart: 1, initialSelectionEnd: 1 });
  expect(input).toHaveValue('123.990.000');
  expect(input.selectionStart).toBe(3);
});
