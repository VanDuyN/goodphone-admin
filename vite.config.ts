import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5173, strictPort: true },
  test: {
    environment: 'jsdom',
    // The address of the mocked API, so that jsdom sends no CORS preflights.
    environmentOptions: { jsdom: { url: 'http://api.test' } },
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    env: { VITE_API_URL: 'http://api.test', TZ: 'America/New_York' },
    restoreMocks: true,
    testTimeout: 15_000,
  },
});
