import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import vercel from './vercel.json';

/**
 * Headers globais do vercel.json (fonte única), aplicados também ao
 * `vite preview`: assim a CSP é testada localmente antes do deploy.
 */
const productionHeaders = Object.fromEntries(
  (vercel.headers.find((h) => h.source === '/(.*)')?.headers ?? [])
    // upgrade-insecure-requests quebraria o preview em http://localhost
    .map(({ key, value }) => [key, value.replace(/;\s*upgrade-insecure-requests/, '')]),
);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2020',
  },
  preview: {
    headers: productionHeaders,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
