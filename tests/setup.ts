import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import i18n from 'i18next';
import { toast } from 'sonner';
import { afterAll, afterEach, beforeAll } from 'vitest';
import '@/i18n';
import { useSession } from '@/stores/session';
import { server } from './support/server';

// What jsdom lacks and Radix or the pages call.
Element.prototype.scrollIntoView = () => undefined;
Element.prototype.hasPointerCapture = () => false;
window.scrollTo = () => undefined;
window.matchMedia = (query) =>
  ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }) as unknown as MediaQueryList;
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// A request no test has answered is a mistake, not a network error.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(async () => {
  // Toasts live outside React: the next test would see them again.
  toast.dismiss();
  cleanup();
  server.resetHandlers();
  localStorage.clear();
  useSession.setState({ user: null, accessToken: null, refreshToken: null, reason: null });
  await i18n.changeLanguage('vi');
});
afterAll(() => server.close());
