/**
 * Makes the pictures that a shared link of the advanced store shows, `advanced-store/public/previews/`: one of the shop
 * and one of each piece, 1200 by 630. They are its own pages, photographed without what is around the piece, and without the price, which changes.
 *
 *   bun scripts/make-preview-images.ts
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import products from '../content/examples/apps/advanced-store/src/app/backend/products.json';

const folder = `${import.meta.dir}/../content/examples/apps/advanced-store/public/previews`;
mkdirSync(folder, { recursive: true });

const server = Bun.spawn(['bun', `${import.meta.dir}/../tests/apps/serve-app.ts`, 'advanced-store'], {
  stdout: 'pipe',
  stderr: 'inherit',
});
process.on('exit', () => server.kill());
const { value } = await server.stdout.getReader().read();
const url = new TextDecoder().decode(value).trim();

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  colorScheme: 'light',
  reducedMotion: 'reduce',
});

const PIECE = `
  main { position: fixed; inset: 0; z-index: 99; padding: 0 !important; background: #e4eaf8; }
  main article { grid-template-columns: 630px 1fr !important; gap: 0 !important; margin: 0 !important; }
  main article svg { width: 630px; height: 630px; }
  main .facts { zoom: 1.7; }
  main a, main button, main dl, main [role=group], main .facts > :nth-child(2) { display: none !important; }
`;
for (const { id } of products) {
  await page.goto(`${url}/products/${id}`);
  await page.locator('article svg').waitFor();
  await page.addStyleTag({ content: PIECE });
  await page.screenshot({ path: `${folder}/${id}.png` });
}

const SHOP = `
  main { position: fixed; inset: 0; z-index: 99; padding: 0 !important; background: #e4eaf8; }
  main form, main .state { display: none !important; }
  main h1 { font-size: 76px !important; text-align: center; }
  main h1, main h1 + * { margin: 0; }
  main p { font-size: 28px; text-align: center; }
  main router-outlet { padding-top: 56px; }
  main .grid { padding: 40px; }
  main .grid li:nth-child(n + 5), main .grid h2, main .grid p, main .grid button { display: none !important; }
`;
await page.goto(`${url}/`);
await page.locator('.grid svg').first().waitFor();
await page.addStyleTag({ content: SHOP });
await page.screenshot({ path: `${folder}/shop.png` });

await browser.close();
process.exit(0);
