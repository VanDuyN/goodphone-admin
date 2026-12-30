import i18n from 'i18next';

const TIME_ZONE = 'Asia/Ho_Chi_Minh';
const locale = () => (i18n.language === 'en' ? 'en-GB' : 'vi-VN');

/** Money is written the Vietnamese way in both languages: `12.990.000 ₫`. */
const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
export const formatMoney = (amount: number) => money.format(amount);

export const formatNumber = (value: number) => new Intl.NumberFormat(locale()).format(value);

/** Short money for the axis of a chart: `12,5 Tr`. */
export const formatCompact = (value: number) =>
  new Intl.NumberFormat(locale(), { notation: 'compact', maximumFractionDigits: 1 }).format(value);

export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat(locale(), {
    timeZone: TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat(locale(), {
    timeZone: TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(iso));

/** A calendar day, `YYYY-MM-DD`, as `dd/mm/yyyy`. */
export const formatDay = (day: string) => day.split('-').reverse().join('/');

/** `dd/mm`, for the axis of a chart. */
export const formatShortDay = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

/** `mm/yyyy` of a `YYYY-MM` month. */
export const formatMonth = (month: string) => `${month.slice(5, 7)}/${month.slice(0, 4)}`;

export const fullName = (person: { firstName: string; lastName: string }) =>
  // The app asks for "Họ" as lastName and "Tên" as firstName; Vietnamese puts the family name first.
  (i18n.language === 'en'
    ? `${person.firstName} ${person.lastName}`
    : `${person.lastName} ${person.firstName}`
  ).trim();
