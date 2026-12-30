import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { Input } from './ui/input';

interface Props {
  value: string;
  onSearch: (value: string) => void;
  label: string;
  maxLength: number;
  className?: string;
}

/** Searches shortly after the last key, or at once on Enter. */
export function SearchInput({ value, onSearch, label, maxLength, className }: Props) {
  const { t } = useTranslation();
  const [text, setText] = useState(value);
  const [shown, setShown] = useState(value);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);

  // The address changed from elsewhere, such as the back button or "clear filters".
  if (value !== shown) {
    setShown(value);
    if (value !== text.trim()) setText(value);
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const search = (next: string) => {
    window.clearTimeout(timer.current);
    if (next.trim() !== value) onSearch(next.trim());
  };

  return (
    <form
      role="search"
      className={cn('relative', className)}
      onSubmit={(event) => {
        event.preventDefault();
        search(text);
      }}
    >
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={input}
        aria-label={label}
        placeholder={label}
        maxLength={maxLength}
        value={text}
        enterKeyHint="search"
        className="px-9"
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => onSearch(next.trim()), 350);
        }}
      />
      {text && (
        <button
          type="button"
          aria-label={t('common.clearSearch')}
          className="absolute top-1/2 right-1 grid size-7 -translate-y-1/2 place-items-center rounded-sm text-muted-foreground hover:bg-muted pointer-coarse:size-10"
          onClick={() => {
            setText('');
            search('');
            input.current?.focus();
          }}
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </form>
  );
}
