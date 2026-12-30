import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  formatCompact,
  formatDay,
  formatMoney,
  formatMonth,
  formatNumber,
  formatShortDay,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import { axisTicks, type Bar } from './sales-bars';

interface Props {
  bars: Bar[];
  byMonth: boolean;
  label: string;
}

/** Revenue in columns. Pointing at a column, or the arrow keys, tell its exact numbers. */
export function SalesChart({ bars, byMonth, label }: Props) {
  const { t } = useTranslation();
  const [chosen, setActive] = useState<number | null>(null);
  const active = chosen !== null && chosen < bars.length ? chosen : null;
  const ticks = axisTicks(Math.max(...bars.map(({ revenue }) => revenue)));
  const top = ticks.at(-1) || 1;
  const every = Math.ceil(bars.length / 8);
  const name = ({ key }: Bar) => (byMonth ? formatMonth(key) : formatDay(key));
  const bar = active === null ? undefined : bars[active];
  const position = active === null ? 0 : ((active + 0.5) / bars.length) * 100;

  const move = (event: React.KeyboardEvent) => {
    const last = bars.length - 1;
    const next = {
      ArrowRight: active === null ? 0 : Math.min(active + 1, last),
      ArrowLeft: active === null ? last : Math.max(active - 1, 0),
      Home: 0,
      End: last,
      Escape: null,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
  };

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-sm text-muted-foreground">
      <div aria-hidden className="relative h-56 w-14">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute right-0 translate-y-1/2 whitespace-nowrap"
            style={{ bottom: `${(tick / top) * 100}%` }}
          >
            {formatCompact(tick)}
          </span>
        ))}
      </div>
      <div
        role="group"
        aria-label={label}
        // The columns are reached with the arrow keys, not with one tab stop each.
        tabIndex={0}
        onKeyDown={move}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className="relative h-56 rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
      >
        {ticks.map((tick) => (
          <div
            key={tick}
            className="absolute inset-x-0 border-t"
            style={{ bottom: `${(tick / top) * 100}%` }}
          />
        ))}
        <div className="absolute inset-0 flex">
          {bars.map((each, index) => (
            <div
              key={each.key}
              data-testid="bar"
              className="flex h-full min-w-0 flex-1 items-end justify-center px-px"
              onPointerEnter={() => setActive(index)}
              onPointerDown={() => setActive(index)}
            >
              <div
                className={cn(
                  'w-full max-w-6 rounded-t-sm bg-chart',
                  active !== null && active !== index && 'opacity-50',
                )}
                style={{
                  height: `${(each.revenue / top) * 100}%`,
                  minHeight: each.revenue > 0 ? 2 : 0,
                }}
              />
            </div>
          ))}
        </div>
        {bar && (
          <div
            className="pointer-events-none absolute bottom-full z-10 mb-1 rounded-md border bg-popover px-3 py-2 whitespace-nowrap text-foreground shadow-md"
            style={{ left: `${position}%`, transform: `translateX(-${position}%)` }}
          >
            <div className="font-semibold">{formatMoney(bar.revenue)}</div>
            <div className="text-muted-foreground">
              {name(bar)}, {t('dashboard.ordersValue', { orders: formatNumber(bar.orders) })}
            </div>
          </div>
        )}
        <span role="status" className="sr-only">
          {bar &&
            `${name(bar)}: ${formatMoney(bar.revenue)}, ${t('dashboard.ordersValue', { orders: formatNumber(bar.orders) })}`}
        </span>
      </div>
      <div aria-hidden className="col-start-2 mt-2 flex">
        {bars.map((each, index) => (
          <div key={each.key} className="flex min-w-0 flex-1 justify-center">
            {index % every === 0 && (
              <span className="whitespace-nowrap">
                {byMonth ? formatMonth(each.key) : formatShortDay(each.key)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
