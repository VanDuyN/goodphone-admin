import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

export const api = (path: string) => `http://api.test/api/v1${path}`;
export const server = setupServer();

export const failure = (
  status: number,
  code: string,
  details: { field: string; message: string }[] = [],
) => HttpResponse.json({ error: { code, message: code, details } }, { status });

export const page = <T>(items: T[], total = items.length) => ({
  items,
  pagination: { page: 1, limit: 20, total, totalPages: Math.ceil(total / 20) },
});

export { http, HttpResponse };
