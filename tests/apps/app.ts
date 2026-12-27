/**
 * `test` for one app: it is built and served once for a file, and `page.goto('/basket')` is an address of it.
 * `APP=C:/shop bun run test:apps basic-store` runs the tests against another app: one that was built from a brief.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expect, test as base } from '@playwright/test';

const start = (name: string): Promise<{ url: string; server: ChildProcess }> =>
  new Promise((resolve, reject) => {
    const server = spawn('bun', [fileURLToPath(new URL('serve-app.ts', import.meta.url)), name]);
    let printed = '';
    const read = (chunk: Buffer): void => {
      printed += chunk.toString();
      const url = /^http:\/\/\S+$/m.exec(printed)?.[0];
      if (url) resolve({ url, server });
    };
    server.stdout.on('data', read);
    server.stderr.on('data', read);
    server.on('exit', () => reject(new Error(printed)));
  });

export const testOf = (name: string) =>
  base.extend<{ noErrors: void }, { appUrl: string }>({
    appUrl: [
      async ({}, use) => {
        const { url, server } = await start(process.env['APP'] ?? name);
        await use(url);
        server.kill();
      },
      { scope: 'worker', timeout: 120_000 },
    ],
    baseURL: async ({ appUrl }, use) => use(appUrl),
    // A page that throws fails its test
    noErrors: [
      async ({ page }, use) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(String(error)));
        await use();
        expect(errors).toEqual([]);
      },
      { auto: true },
    ],
  });

export { expect };
