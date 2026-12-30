import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { daysBetween, isDay } from '@/lib/vietnam-time';
import { Input } from './ui/input';

interface Props {
  from: string | undefined;
  to: string | undefined;
  onChange: (range: { from: string | undefined; to: string | undefined }) => void;
  /** Said when the end is before the start, or when the period is too long. */
  invalidText: string;
  /** Both days are needed, and at most this many of them. */
  maxDays?: number;
}

/** Two days. What is chosen is passed on once it makes sense; until then it stays here. */
export function DateRange({ from = '', to = '', onChange, invalidText, maxDays }: Props) {
  const { t } = useTranslation();
  const id = useId();
  const [draft, setDraft] = useState({ from, to });
  const [given, setGiven] = useState({ from, to });
  if (given.from !== from || given.to !== to) {
    setGiven({ from, to });
    setDraft({ from, to });
  }

  const complete = [draft.from, draft.to].every((day) => (day === '' ? !maxDays : isDay(day)));
  const length = draft.from && draft.to ? daysBetween(draft.from, draft.to) : 1;
  const wrong = complete && (length < 1 || length > (maxDays ?? Infinity));

  const change = (next: typeof draft) => {
    setDraft(next);
    if ([next.from, next.to].some((day) => (day === '' ? maxDays : !isDay(day)))) return;
    if (next.from && next.to) {
      const days = daysBetween(next.from, next.to);
      if (days < 1 || days > (maxDays ?? Infinity)) return;
    }
    onChange({ from: next.from || undefined, to: next.to || undefined });
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap gap-3">
        {(['from', 'to'] as const).map((side) => (
          <div key={side} className="flex flex-col gap-1">
            <label htmlFor={`${id}-${side}`} className="text-sm text-muted-foreground">
              {t(`common.${side}`)}
            </label>
            <Input
              id={`${id}-${side}`}
              type="date"
              min="2000-01-01"
              max="2100-12-31"
              className="w-40"
              value={draft[side]}
              aria-invalid={wrong}
              aria-describedby={wrong ? `${id}-error` : undefined}
              onChange={(event) => change({ ...draft, [side]: event.target.value })}
            />
          </div>
        ))}
      </div>
      {wrong && (
        <p id={`${id}-error`} role="alert" className="text-destructive">
          {invalidText}
        </p>
      )}
    </div>
  );
}
