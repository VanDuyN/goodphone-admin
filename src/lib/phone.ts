/** Vietnamese mobile numbers, the same rule as the API. Spaces, dots and dashes are dropped first. */
const PHONE = /^(\+?84|0)(1[2689]|3[2-9]|5[25689]|7[06789]|8[0-9]|9[0-9])(\d{7})$/;

export const normalisePhone = (value: string) => value.replace(/[\s.-]/g, '');
export const isPhone = (value: string) => PHONE.test(normalisePhone(value));
