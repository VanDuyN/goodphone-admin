// The shop counts its days in Vietnam, wherever the browser is. Vietnam is seven hours ahead of
// UTC all year; it has no daylight saving time.
const DAY = 86_400_000;
const OFFSET = 7 * 3_600_000;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** The calendar day in Vietnam at a moment, written `YYYY-MM-DD`. */
export const dayOf = (time: Date) => new Date(time.getTime() + OFFSET).toISOString().slice(0, 10);

export const today = () => dayOf(new Date());

export const addDays = (day: string, days: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);

/** How many days a period has, both ends included. */
export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY) + 1;

/** Whether the API takes this day: a real one, from 2000 to 2100. */
export function isDay(value: string) {
  if (!DAY_PATTERN.test(value) || value < '2000-01-01' || value > '2100-12-31') return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}
